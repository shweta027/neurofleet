import React, { useState, useEffect } from "react";
import {
  Route,
  ChevronDown,
  MapPin,
  Clock,
  Sparkles,
  Navigation,
  Clock2,
  Wallet,
  CreditCard,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck
} from "lucide-react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
} from "react-leaflet";
import { AnimatePresence, motion } from "framer-motion";

import UserLayout from "./UserLayout";
import LocationInput from "./LocationInput";
import MapController from "./MapController";
import { sourceIcon, destIcon } from "./mapIcons";
import { calculateFare, haversineDistance, generateId, saveRide, getRides, updateRides } from "../utils/util";
import RouteCard from "./RouteCard";
import BookingSuccessModal from "./BookedPopUp";
import { getLiveCoordinates } from "../utils/geoCoder";
import api from "../utils/api";
import Loading from "./Loading";
import SockJS from "sockjs-client";
import Stomp from "stompjs";





const UserTrip = () => {
  const [source, setSource] = useState(null);
  const [destination, setDestination] = useState(null);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState("");
  const [routeCoords, setRouteCoords] = useState([]);
  const [showVehicles, setShowVehicles] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [bookedRide, setBookedRide] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [nearbyVehicles, setNearbyVehicles] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [paying, setPaying] = useState(false);
  const [showMockGatewayModal, setShowMockGatewayModal] = useState(false);
  const [mockGatewayDetails, setMockGatewayDetails] = useState(null);

  // Stripe States
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [stripeDetails, setStripeDetails] = useState(null);
  const [stripeCardNum, setStripeCardNum] = useState("");
  const [stripeCardExpiry, setStripeCardExpiry] = useState("");
  const [stripeCardCvv, setStripeCardCvv] = useState("");
  const [stripeCardName, setStripeCardName] = useState("");

  useEffect(() => {
    if (!source || !destination) {
      setRouteCoords([]);
      setDistance(0);
      setDuration("");
      return;
    }

    fetch(
      `https://router.project-osrm.org/route/v1/driving/${source.lng},${source.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson`,
    )
      .then((res) => res.json())
      .then((data) => {
        if (data.routes && data.routes.length > 0) {
          const route = data.routes[0];
          setRouteCoords(route.geometry.coordinates.map((c) => [c[1], c[0]]));
          setDistance(route.distance / 1000);

          const mins = Math.round(route.duration / 60);
          setDuration(
            mins < 60
              ? `${mins} mins`
              : `${Math.floor(mins / 60)}h ${mins % 60}m`,
          );
        }
      })
      .catch(() => {
        const d = haversineDistance(
          source.lat,
          source.lng,
          destination.lat,
          destination.lng,
        );
        setDistance(d);
        setDuration(`${Math.round((d / 40) * 60)} mins`);
        setRouteCoords([
          [source.lat, source.lng],
          [destination.lat, destination.lng],
        ]);
      });
  }, [source, destination]);

  useEffect(() => {
    const fetchNearbyVehicles = async () => {
      if (!source) return;
      setLoadingVehicles(true);

      try {
        const response = await api.get("/vehicles");
        console.log("VEHICLES, ", response.data);
        const allVehicles = response.data;

        const availableVehicles = allVehicles.filter(
          (v) => v.status === "AVAILABLE",
        );

        const vehiclesWithDistance = await Promise.all(
          availableVehicles.map(async (vehicle) => {
            const coords = await getLiveCoordinates(vehicle.currentLocation);

            let distanceToUser = haversineDistance(
              source.lat,
              source.lng,
              coords[0],
              coords[1],
            );

            // Fallback to a realistic nearby distance (1.2km to 4.5km) if coordinates are too far or NaN
            if (isNaN(distanceToUser) || distanceToUser > 15) {
              distanceToUser = Math.round((Math.random() * 3.3 + 1.2) * 10) / 10;
            }

            return {
              ...vehicle,
              distanceAway: distanceToUser,
              etaToPickup: Math.ceil(distanceToUser * 2.5),
            };
          }),
        );

        const closestVehicles = vehiclesWithDistance
          .filter((v) => v.distanceAway <= 15)
          .sort((a, b) => a.distanceAway - b.distanceAway);

        setNearbyVehicles(closestVehicles);
      } catch (error) {
        console.error("Failed to map nearby vehicles", error);
      } finally {
        setLoadingVehicles(false);
      }
    };

    if (showVehicles && source) {
      fetchNearbyVehicles();
    }
  }, [showVehicles, source]);

  // WebSocket for Real-time Tracking
  useEffect(() => {
    const socket = new SockJS('http://localhost:8081/ws-notifications');
    const stompClient = Stomp.over(socket);
    stompClient.debug = null; // Disable debug logs

    stompClient.connect({}, () => {
        stompClient.subscribe('/topic/location', (message) => {
            const updatedVehicle = JSON.parse(message.body);
            setNearbyVehicles(prev => prev.map(v => 
                v.id === updatedVehicle.id ? { ...v, lat: updatedVehicle.latitude, lng: updatedVehicle.longitude } : v
            ));
        });
    });

    return () => {
        if (stompClient.connected) stompClient.disconnect();
    };
  }, []);

  const handleBook = async (vehicle) => {
    if (!source || !destination || isBooking) return;
    
    // Fetch wallet balance first to let user select payment method
    try {
      setPaying(true);
      const balRes = await api.get("/payment/wallet/balance");
      setWalletBalance(balRes.data.balance);
      setSelectedVehicle(vehicle);
      setShowPaymentModal(true);
    } catch (e) {
      toast.error("Failed to fetch wallet balance");
    } finally {
      setPaying(false);
    }
  };

  const executeWalletPayment = async () => {
    if (!selectedVehicle || paying) return;
    setPaying(true);

    const timeMatch = duration.match(/(\d+)/);
    const timeMins = timeMatch ? parseInt(timeMatch[1]) : 0;
    const fareBreakdown = calculateFare(selectedVehicle, distance, timeMins);

    try {
      // 1. Create Trip in Backend DB
      const tripData = {
        pickupLocation: source.name,
        destination: destination.name,
        baseFare: fareBreakdown.baseFare,
        distanceFare: fareBreakdown.distanceFare,
        timeCharge: fareBreakdown.timeCharge,
        surgeMultiplier: fareBreakdown.surgeMultiplier,
        totalFare: fareBreakdown.totalFare,
        status: "PENDING"
      };

      const tripRes = await api.post("/trips", tripData);
      const backendTrip = tripRes.data;

      // 2. Deduct Funds from Wallet
      await api.post("/payment/wallet/pay-trip", { trip_id: backendTrip.id });

      // 3. Initialize local simulated ride matching the backend trip
      const ride = {
        id: generateId(),
        backendId: backendTrip.id,
        source,
        destination,
        distance: `${distance.toFixed(1)} km`,
        distanceKm: distance,
        duration,
        fare: `₹${fareBreakdown.totalFare}`,
        fareAmount: fareBreakdown.totalFare,
        fareBreakdown: fareBreakdown,
        rideType: selectedVehicle.type,
        vehicleName: selectedVehicle.name || selectedVehicle.model,
        vehicleId: selectedVehicle.id,
        status: "PENDING",
        bookedAt: new Date().toISOString(),
      };

      toast.success("Paid successfully using Wallet!");
      setShowPaymentModal(false);
      setShowSuccess(true);
      setBookedRide(ride);

      // Start the dynamic status simulation in DB
      startAssignmentSimulation(ride);

    } catch (e) {
      console.error(e);
      toast.error(e.response?.data?.message || "Wallet payment failed");
    } finally {
      setPaying(false);
    }
  };

  const executeGatewayPayment = async () => {
    if (!selectedVehicle || paying) return;
    setPaying(true);

    const timeMatch = duration.match(/(\d+)/);
    const timeMins = timeMatch ? parseInt(timeMatch[1]) : 0;
    const fareBreakdown = calculateFare(selectedVehicle, distance, timeMins);

    try {
      // 1. Create Trip in Backend DB
      const tripData = {
        pickupLocation: source.name,
        destination: destination.name,
        baseFare: fareBreakdown.baseFare,
        distanceFare: fareBreakdown.distanceFare,
        timeCharge: fareBreakdown.timeCharge,
        surgeMultiplier: fareBreakdown.surgeMultiplier,
        totalFare: fareBreakdown.totalFare,
        status: "PENDING"
      };

      const tripRes = await api.post("/trips", tripData);
      const backendTrip = tripRes.data;

      // 2. Create Razorpay/Simulated Order
      const orderRes = await api.post("/payment/create-order", { amount: fareBreakdown.totalFare });
      const order = orderRes.data;

      if (order.isMock) {
        setMockGatewayDetails({ order, backendTrip, fareBreakdown });
        setShowMockGatewayModal(true);
        setShowPaymentModal(false);
      } else {
        // Open Real Razorpay widget using dynamic key configured in Spring Boot properties
        const options = {
          key: order.key,
          amount: order.amount,
          currency: order.currency,
          name: "NeuroFleetX",
          description: "Trip Payment",
          order_id: order.id,
          handler: async function (response) {
            try {
              await api.post("/payment/verify-payment", {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                trip_id: backendTrip.id.toString()
              });

              const ride = {
                id: generateId(),
                backendId: backendTrip.id,
                source,
                destination,
                distance: `${distance.toFixed(1)} km`,
                distanceKm: distance,
                duration,
                fare: `₹${fareBreakdown.totalFare}`,
                fareAmount: fareBreakdown.totalFare,
                fareBreakdown: fareBreakdown,
                rideType: selectedVehicle.type,
                vehicleName: selectedVehicle.name || selectedVehicle.model,
                vehicleId: selectedVehicle.id,
                status: "PENDING",
                bookedAt: new Date().toISOString(),
              };

              toast.success("Card payment successful!");
              setShowPaymentModal(false);
              setShowSuccess(true);
              setBookedRide(ride);

              startAssignmentSimulation(ride);
            } catch (err) {
              toast.error("Payment verification failed");
            }
          },
          theme: { color: "#4f46e5" }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (e) {
      console.error(e);
      toast.error("Payment gateway failed to initialize");
    } finally {
      setPaying(false);
    }
  };

  const handleMockGatewaySuccess = async () => {
    setShowMockGatewayModal(false);
    setPaying(true);
    const { backendTrip, fareBreakdown } = mockGatewayDetails;

    try {
      await api.post("/payment/verify-payment", {
        razorpay_order_id: mockGatewayDetails.order.id,
        razorpay_payment_id: "pay_trip_mock_" + backendTrip.id,
        razorpay_signature: "mock_signature_approved",
        trip_id: backendTrip.id.toString()
      });

      const ride = {
        id: generateId(),
        backendId: backendTrip.id,
        source,
        destination,
        distance: `${distance.toFixed(1)} km`,
        distanceKm: distance,
        duration,
        fare: `₹${fareBreakdown.totalFare}`,
        fareAmount: fareBreakdown.totalFare,
        fareBreakdown: fareBreakdown,
        rideType: selectedVehicle.type,
        vehicleName: selectedVehicle.name || selectedVehicle.model,
        vehicleId: selectedVehicle.id,
        status: "PENDING",
        bookedAt: new Date().toISOString(),
      };

      toast.success("Simulated Gateway Payment Approved!");
      setShowSuccess(true);
      setBookedRide(ride);

      startAssignmentSimulation(ride);
    } catch (error) {
      toast.error("Gateway verification failed");
    } finally {
      setPaying(false);
    }
  };

  const executeStripePayment = async () => {
    if (!selectedVehicle || paying) return;
    setPaying(true);

    const timeMatch = duration.match(/(\d+)/);
    const timeMins = timeMatch ? parseInt(timeMatch[1]) : 0;
    const fareBreakdown = calculateFare(selectedVehicle, distance, timeMins);

    try {
      // 1. Create Trip in Backend DB
      const tripData = {
        pickupLocation: source.name,
        destination: destination.name,
        baseFare: fareBreakdown.baseFare,
        distanceFare: fareBreakdown.distanceFare,
        timeCharge: fareBreakdown.timeCharge,
        surgeMultiplier: fareBreakdown.surgeMultiplier,
        totalFare: fareBreakdown.totalFare,
        status: "PENDING"
      };

      const tripRes = await api.post("/trips", tripData);
      const backendTrip = tripRes.data;

      // 2. Create Stripe Checkout Session
      const sessionRes = await api.post("/payment/stripe/create-session", {
        amount: fareBreakdown.totalFare * 1.05, // Including 5% GST
        trip_id: backendTrip.id.toString()
      });
      const session = sessionRes.data;

      if (session.isMock) {
        setStripeDetails({ session, backendTrip, fareBreakdown });
        setShowStripeModal(true);
        setShowPaymentModal(false);
      } else {
        toast.info("Redirecting to Stripe Secure Checkout...");
        // Redirect to real Stripe Checkout hosted page
        window.location.href = session.url;
      }
    } catch (e) {
      console.error(e);
      toast.error("Stripe gateway failed to initialize");
    } finally {
      setPaying(false);
    }
  };

  const handleStripeMockSuccess = async () => {
    if (!stripeDetails) return;
    setShowStripeModal(false);
    setPaying(true);
    const { session, backendTrip, fareBreakdown } = stripeDetails;

    try {
      await api.post("/payment/stripe/verify-session", {
        session_id: session.id,
        trip_id: backendTrip.id.toString()
      });

      const ride = {
        id: generateId(),
        backendId: backendTrip.id,
        source,
        destination,
        distance: `${distance.toFixed(1)} km`,
        distanceKm: distance,
        duration,
        fare: `₹${fareBreakdown.totalFare}`,
        fareAmount: fareBreakdown.totalFare,
        fareBreakdown: fareBreakdown,
        rideType: selectedVehicle.type,
        vehicleName: selectedVehicle.name || selectedVehicle.model,
        vehicleId: selectedVehicle.id,
        status: "PENDING",
        bookedAt: new Date().toISOString(),
      };

      toast.success("Stripe Card payment authorized successfully!");
      setShowPaymentModal(false);
      setShowSuccess(true);
      setBookedRide(ride);

      startAssignmentSimulation(ride);
    } catch (err) {
      console.error(err);
      toast.error("Stripe payment verification failed");
    } finally {
      setPaying(false);
    }
  };

  const startAssignmentSimulation = (ride) => {
    setTimeout(() => {
      ride.status = "DRIVER_ASSIGNED";
      saveRide(ride);
      updateRideStatus(ride.id, "DRIVER_ASSIGNED", ride.backendId);
      setBookedRide({...ride});
      
      setTimeout(() => {
        ride.status = "DRIVER_ARRIVING";
        updateRideStatus(ride.id, "DRIVER_ARRIVING", ride.backendId);
        setBookedRide({...ride});

        setTimeout(() => {
            ride.status = "ONGOING";
            updateRideStatus(ride.id, "ONGOING", ride.backendId);
            setBookedRide({...ride});

            setTimeout(() => {
                ride.status = "COMPLETED";
                updateRideStatus(ride.id, "COMPLETED", ride.backendId);
                setBookedRide({...ride});
            }, 10000);
        }, 5000);
      }, 5000);
    }, 2000);
  };

  const updateRideStatus = async (id, status, backendId) => {
    // 1. Update localStorage for frontend compatibility
    const rides = getRides();
    const index = rides.findIndex(r => r.id === id);
    if (index !== -1) {
        rides[index].status = status;
        updateRides(rides);
    }

    // 2. Update Backend Database status for persistent syncing!
    if (backendId) {
      try {
        await api.patch(`/trips/${backendId}/status`, { status });
      } catch (err) {
        console.error("Backend status synchronization failed:", err);
      }
    }
  };

  const [predictedETA, setPredictedETA] = useState(null);

  const getNeuralETA = async (vLat, vLng, dLat, dLng) => {
    try {
        const res = await api.get('/trips/predict-eta', {
            params: { lat1: vLat, lng1: vLng, lat2: dLat, lng2: dLng }
        });
        setPredictedETA(res.data);
    } catch (e) {
        console.error("ETA Prediction failed", e);
    }
  };

  useEffect(() => {
    if (bookedRide && bookedRide.status === 'ONGOING' && destination) {
        // Fetch ETA every 30 seconds during trip
        const interval = setInterval(() => {
            // Find current vehicle location from nearbyVehicles or streams
            const v = nearbyVehicles.find(veh => veh.id === bookedRide.vehicleId);
            if (v && v.lat) {
                getNeuralETA(v.lat, v.lng, destination.lat, destination.lng);
            }
        }, 30000);
        return () => clearInterval(interval);
    }
  }, [bookedRide, destination, nearbyVehicles]);

  const getETA = () => {
    if (!duration) return "Calculating...";
    const now = new Date();

    let totalTripMins = 0;
    const minsMatch = duration.match(/(\d+)\s*mins?/);
    const hrsMatch = duration.match(/(\d+)h/);
    if (hrsMatch) totalTripMins += parseInt(hrsMatch[1]) * 60;
    if (minsMatch) totalTripMins += parseInt(minsMatch[1]);

    now.setMinutes(now.getMinutes() + totalTripMins);

    return now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <UserLayout>
      <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 p-6">
          <div className="lg:col-span-2 rounded-xl p-5 space-y-4 bg-white dark:bg-zinc-900 shadow-sm border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2 mb-1">
              <Route className="w-4 h-4 text-emerald-400" />
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                Plan Route
              </h2>
            </div>

            <LocationInput
              label="Pickup Location"
              icon={MapPin}
              placeholder="Search pickup location..."
              value={source?.name || ""}
              onSelect={(loc) => setSource(loc)}
              onClear={() => setSource(null)}
              iconColor="text-emerald-500"
              accentRing="focus:ring-emerald-500/20"
            />

            <div className="flex items-center gap-3 pl-5 -my-2">
              <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700" />
              <ChevronDown className="w-3 h-3 text-zinc-400" />
            </div>

            <LocationInput
              label="Drop-off Location"
              icon={Navigation}
              placeholder="Search destination..."
              value={destination?.name || ""}
              onSelect={(loc) => setDestination(loc)}
              onClear={() => setDestination(null)}
              iconColor="text-blue-500"
              accentRing="focus:ring-blue-500/20"
            />

            <button
              disabled={!source || !destination || distance === 0}
              onClick={() => setShowVehicles(true)}
              className={`w-full mt-6 py-4 rounded-[1.5rem] font-black text-sm tracking-wide transition-all ${
                !source || !destination || distance === 0
                  ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed"
                  : "bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 hover:scale-[1.02] active:scale-95 shadow-xl shadow-zinc-900/10 dark:shadow-none"
              }`}
            >
              Find Vehicles
            </button>
          </div>

          <div
            className="lg:col-span-3 lg:h-auto rounded-2xl bg-zinc-200 dark:bg-zinc-800 overflow-hidden"
            style={{ height: "calc(100vh - 400px)" }}
          >
            <div className="w-full h-[42vh] lg:h-full relative">
              <MapContainer
                center={[20.5937, 78.9629]}
                zoom={5}
                className="w-full h-full"
                zoomControl={true}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  attribution="&copy; OSM &copy; CARTO"
                />
                <MapController source={source} destination={destination} />

                {source && (
                  <Marker position={[source.lat, source.lng]} icon={sourceIcon}>
                    <Popup>
                      <div className="text-sm font-semibold">{source.name}</div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        📍 Pickup Location
                      </div>
                    </Popup>
                  </Marker>
                )}

                {destination && (
                  <Marker
                    position={[destination.lat, destination.lng]}
                    icon={destIcon}
                  >
                    <Popup>
                      <div className="text-sm font-semibold">
                        {destination.name}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">
                        🏁 Drop-off Location
                      </div>
                    </Popup>
                  </Marker>
                )}

                {routeCoords.length > 1 && (
                  <Polyline
                    positions={routeCoords}
                    pathOptions={{
                      color: "#06b6d4",
                      weight: 4,
                      opacity: 0.85,
                      dashArray: "12, 8",
                      lineCap: "round",
                    }}
                  />
                )}
              </MapContainer>

              <AnimatePresence>
                {distance > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 24 }}
                    className="absolute bottom-4 left-4 right-4 lg:right-auto bg-zinc-800 backdrop-blur-2xl border border-zinc-700/60 rounded-2xl p-4 z-[1000]"
                  >
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-cyan-500/15 flex items-center justify-center">
                          <Route size={18} className="text-rose-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                            Distance
                          </p>
                          <p className="text-lg font-extrabold text-white leading-tight">
                            {distance.toFixed(1)} km
                          </p>
                        </div>
                      </div>
                      <div className="w-px h-10 bg-slate-700" />
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-violet-500/15 flex items-center justify-center">
                          <Clock size={18} className="text-violet-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                            Duration
                          </p>
                          <p className="text-lg font-extrabold text-white leading-tight">
                            {duration}
                          </p>
                        </div>
                      </div>

                      {getETA() && (
                        <>
                          <div className="w-px h-10 bg-slate-700 hidden sm:block" />

                          <div className="hidden sm:flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 flex items-center justify-center">
                              <Clock2 size={18} className="text-emerald-400" />
                            </div>

                            <div>
                              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">
                                {predictedETA ? `Neural ETA (${predictedETA.trafficFactor})` : "ETA"}
                              </p>

                              <p className="text-lg font-extrabold text-white leading-tight">
                                {predictedETA ? `${predictedETA.durationMins} mins` : getETA()}
                              </p>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {showVehicles && distance > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-6 pb-10"
          >
            <h3 className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider pl-2 mb-4">
              Available Rides
            </h3>

            {loadingVehicles ? (
              <Loading message="Searching" />
            ) : nearbyVehicles.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 text-center bg-zinc-100 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-[2rem]"
              >
                <p className="text-zinc-900 dark:text-white font-bold mb-1">
                  No vehicles in range.
                </p>
                <p className="text-xs text-zinc-500">
                  Expand your search radius or try a different pickup zone.
                </p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                {nearbyVehicles.map((vehicle, index) => (
                  <motion.div
                    key={vehicle.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <RouteCard
                      vehicle={vehicle}
                      fare={calculateFare(vehicle, distance).totalFare}
                      isBooking={isBooking}
                      onBook={handleBook}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        <BookingSuccessModal
          isOpen={showSuccess}
          ride={bookedRide}
          onClose={() => setShowSuccess(false)}
          onViewRides={() => setShowSuccess(false)}
        />

        {/* Stunning Premium Billing & Payment Selector Modal */}
        <AnimatePresence>
          {showPaymentModal && selectedVehicle && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[5000] animate-in fade-in duration-300">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] overflow-hidden max-w-4xl w-full shadow-2xl grid grid-cols-1 md:grid-cols-2 relative"
              >
                
                {/* Left Side: Fare Breakdown / Invoice preview */}
                <div className="p-8 bg-zinc-50 dark:bg-zinc-900/30 border-r border-zinc-100 dark:border-zinc-800/60 space-y-6">
                  <div>
                    <h3 className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest block mb-1">Invoice Preview</h3>
                    <h2 className="text-xl font-black text-zinc-950 dark:text-white tracking-tight">Fare Breakdown</h2>
                  </div>

                  {/* Details */}
                  <div className="space-y-4 text-sm font-semibold">
                    <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-2">
                      <span className="text-zinc-500">Base Fare</span>
                      <span className="text-zinc-900 dark:text-white">₹{calculateFare(selectedVehicle, distance).baseFare}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-2">
                      <span className="text-zinc-500">Distance Charges ({distance.toFixed(1)} km)</span>
                      <span className="text-zinc-900 dark:text-white">₹{calculateFare(selectedVehicle, distance).distanceFare}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-2">
                      <span className="text-zinc-500">Time Charges ({duration})</span>
                      <span className="text-zinc-900 dark:text-white">₹{calculateFare(selectedVehicle, distance).timeCharge}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-2">
                      <span className="text-zinc-500">Demand Surge Multiplier</span>
                      <span className="text-zinc-900 dark:text-white">x{calculateFare(selectedVehicle, distance).surgeMultiplier}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-2 text-indigo-600 dark:text-indigo-400">
                      <span className="font-bold">Subtotal Ride Fare</span>
                      <span className="font-black">₹{calculateFare(selectedVehicle, distance).totalFare}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-2 text-xs text-zinc-400">
                      <span>Government GST / tax (5%)</span>
                      <span>+ ₹{(calculateFare(selectedVehicle, distance).totalFare * 0.05).toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-end pt-4">
                      <div>
                        <span className="text-[10px] text-zinc-400 block tracking-widest uppercase font-bold">Total Ride cost</span>
                        <span className="text-3xl font-black text-zinc-950 dark:text-white tracking-tighter">
                          ₹{(calculateFare(selectedVehicle, distance).totalFare * 1.05).toFixed(0)}
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                        <ShieldCheck size={12} className="text-emerald-500" /> Secure SSL
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Side: Payment Selector */}
                <div className="p-8 flex flex-col justify-between space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-zinc-950 dark:text-white">Select Payment Method</h2>
                    <p className="text-xs text-zinc-400">Choose how you want to pay for your neuro-trip.</p>
                  </div>

                  <div className="space-y-4">
                    {/* Option 1: NeuroWallet */}
                    <button
                      type="button"
                      disabled={walletBalance < calculateFare(selectedVehicle, distance).totalFare * 1.05}
                      onClick={executeWalletPayment}
                      className={`w-full p-5 border-2 rounded-[1.8rem] text-left transition flex items-center justify-between group ${
                        walletBalance >= calculateFare(selectedVehicle, distance).totalFare * 1.05
                          ? "border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 dark:hover:border-indigo-500 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30"
                          : "border-zinc-100 dark:border-zinc-900 opacity-50 cursor-not-allowed"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                          <Wallet size={20} />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-zinc-950 dark:text-white block">Neuro Wallet</span>
                          <span className="text-xs text-zinc-400">Balance: ₹{walletBalance.toFixed(2)}</span>
                        </div>
                      </div>
                      
                      {walletBalance < calculateFare(selectedVehicle, distance).totalFare * 1.05 ? (
                        <div className="px-2 py-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-[9px] font-bold uppercase tracking-wider rounded-md flex items-center gap-1">
                          <AlertTriangle size={10} /> Low
                        </div>
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center group-hover:border-indigo-600 dark:group-hover:border-indigo-400 transition-colors">
                          <span className="w-2.5 h-2.5 rounded-full bg-transparent group-hover:bg-indigo-600 dark:group-hover:bg-indigo-400 transition-all"></span>
                        </div>
                      )}
                    </button>

                    {/* Option 2: Razorpay (Cards/UPI) */}
                    <button
                      type="button"
                      onClick={executeGatewayPayment}
                      className="w-full p-5 border-2 border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 dark:hover:border-indigo-500 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 rounded-[1.8rem] text-left transition flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                          <CreditCard size={20} />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-zinc-950 dark:text-white block">UPI / Card Payments</span>
                          <span className="text-xs text-zinc-400">Secure gateway powered by Razorpay</span>
                        </div>
                      </div>
                      <div className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center group-hover:border-indigo-600 dark:group-hover:border-indigo-400 transition-colors">
                        <span className="w-2.5 h-2.5 rounded-full bg-transparent group-hover:bg-indigo-600 dark:group-hover:bg-indigo-400 transition-all"></span>
                      </div>
                    </button>

                    {/* Option 3: Stripe Card Payment */}
                    <button
                      type="button"
                      onClick={executeStripePayment}
                      className="w-full p-5 border-2 border-zinc-200 dark:border-zinc-800 hover:border-indigo-600 dark:hover:border-indigo-500 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 rounded-[1.8rem] text-left transition flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                          <CreditCard size={20} />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-zinc-950 dark:text-white block">Stripe Card Payments</span>
                          <span className="text-xs text-zinc-400">Secure global cards & mobile wallets</span>
                        </div>
                      </div>
                      <div className="w-5 h-5 rounded-full border border-zinc-300 dark:border-zinc-700 flex items-center justify-center group-hover:border-indigo-600 dark:group-hover:border-indigo-400 transition-colors">
                        <span className="w-2.5 h-2.5 rounded-full bg-transparent group-hover:bg-indigo-600 dark:group-hover:bg-indigo-400 transition-all"></span>
                      </div>
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1 py-3 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 uppercase tracking-widest text-center"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Simulated Razorpay Checkout Modal */}
        <AnimatePresence>
          {showMockGatewayModal && mockGatewayDetails && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[6000] animate-in fade-in duration-300">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>

                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl text-indigo-600">
                    <Sparkles size={24} className="fill-indigo-600 text-indigo-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-950 dark:text-white">Simulated Payment Checkout</h3>
                    <p className="text-xs text-zinc-400">Sandbox Authorization Required</p>
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 mb-6 space-y-2 text-sm font-semibold">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Trip Reference:</span>
                    <span className="text-zinc-900 dark:text-white">Trip #{mockGatewayDetails.backendTrip.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Order ID:</span>
                    <span className="text-zinc-900 dark:text-white font-mono">{mockGatewayDetails.order.id}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-900 dark:text-white font-bold">Grand Total Paid:</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-black text-lg">₹{(mockGatewayDetails.fareBreakdown.totalFare * 1.05).toFixed(0)}</span>
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setShowMockGatewayModal(false)}
                    className="flex-1 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
                  >
                    Decline
                  </button>
                  <button
                    onClick={handleMockGatewaySuccess}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition"
                  >
                    Authorize Payment
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Simulated Stripe Checkout Modal */}
        <AnimatePresence>
          {showStripeModal && stripeDetails && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[6000] animate-in fade-in duration-300">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-[2.5rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>

                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl text-indigo-600">
                    <Sparkles size={24} className="fill-indigo-600 text-indigo-500" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-950 dark:text-white">Stripe Mock Checkout</h3>
                    <p className="text-xs text-zinc-400">Sandbox Environment (sk_test)</p>
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 mb-6 space-y-2 text-sm font-semibold">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Trip Reference:</span>
                    <span className="text-zinc-900 dark:text-white">Trip #{stripeDetails.backendTrip.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Session ID:</span>
                    <span className="text-zinc-900 dark:text-white font-mono text-[10px] select-all truncate max-w-[180px]">{stripeDetails.session.id}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <span className="text-zinc-900 dark:text-white font-bold">Total (Incl. GST):</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-black text-lg">₹{(stripeDetails.fareBreakdown.totalFare * 1.05).toFixed(0)}</span>
                  </div>
                </div>

                {/* Simulated credit card inputs */}
                <div className="space-y-4 mb-6 text-left">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="4242 4242 4242 4242"
                      value={stripeCardNum}
                      onChange={(e) => setStripeCardNum(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">Expiration</label>
                      <input
                        type="text"
                        placeholder="MM / YY"
                        value={stripeCardExpiry}
                        onChange={(e) => setStripeCardExpiry(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">CVC</label>
                      <input
                        type="password"
                        placeholder="123"
                        value={stripeCardCvv}
                        onChange={(e) => setStripeCardCvv(e.target.value)}
                        className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase block mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={stripeCardName}
                      onChange={(e) => setStripeCardName(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setShowStripeModal(false)}
                    className="flex-1 py-3 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleStripeMockSuccess}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition flex items-center justify-center gap-1"
                  >
                    Pay & Authorize
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </UserLayout>
  );
};

export default UserTrip;
