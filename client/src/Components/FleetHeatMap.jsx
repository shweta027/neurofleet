import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, useMap, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet.heat';
import 'leaflet/dist/leaflet.css';
import { getLiveCoordinates } from '../utils/geoCoder';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { Activity, Sparkles } from 'lucide-react';
import { sourceIcon } from './mapIcons';
const jitter = (coord) => [
  coord[0] + (Math.random() - 0.5) * 0.005, 
  coord[1] + (Math.random() - 0.5) * 0.005,
  coord[2],
];


// const baseTrafficPoints = [
//   [28.6304, 77.2177, 1.0], [28.6310, 77.2180, 0.9], [28.6290, 77.2150, 0.9],
//   [28.6320, 77.2190, 0.8], [28.6280, 77.2140, 0.8], 
//   [28.4906, 77.0888, 0.9], [28.4920, 77.0900, 0.8], [28.4880, 77.0850, 0.7],
//   [28.4595, 77.0266, 0.6], [28.4600, 77.0280, 0.5],
//   [28.5708, 77.3206, 0.8], [28.5720, 77.3220, 0.7], [28.5690, 77.3180, 0.6],
//   [28.5677, 77.2113, 0.5], [28.5500, 77.2000, 0.4], [28.5400, 77.1900, 0.4],
// ];


const useDynamicPoints = (initial) => {
  const [points, setPoints] = useState(initial);

  useEffect(() => {
    const timer = setInterval(() => {
      setPoints((prev) => prev.map(jitter));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  return points;
};


// const createCarIcon = () => {
//   const svg = `
//     <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28">
//       <defs>
//         <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
//           <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.4"/>
//         </filter>
//       </defs>
//       <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z" fill="#111827" stroke="#ffffff" stroke-width="1.5" filter="url(#shadow)"/>
//     </svg>
//   `;
//   return L.divIcon({
//     className: 'uber-car-icon',
//     html: svg,
//     iconSize: [28, 28],
//     iconAnchor: [14, 14], 
//   });
// };

const createCarIcon = (type) => {
  const isEV = type === 'EV';
  const accentColor = isEV ? '#10b981' : '#f97316'; 

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="32" height="32">
      <defs>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000000" flood-opacity="0.3"/>
        </filter>
      </defs>

      <rect x="10" y="12" width="4" height="8" rx="1.5" fill="#18181b"/>
      <rect x="34" y="12" width="4" height="8" rx="1.5" fill="#18181b"/>
      <rect x="10" y="28" width="4" height="8" rx="1.5" fill="#18181b"/>
      <rect x="34" y="28" width="4" height="8" rx="1.5" fill="#18181b"/>

      <rect x="12" y="6" width="24" height="36" rx="5" fill="#ffffff" filter="url(#shadow)"/>
      
      <rect x="15" y="18" width="18" height="12" rx="2" fill="${accentColor}"/>
      
      <path d="M 14 17 Q 24 13 34 17 L 31 18 L 17 18 Z" fill="#27272a"/>
      
      <path d="M 16 30 L 32 30 Q 24 33 16 30 Z" fill="#27272a"/>

      <rect x="14" y="6" width="5" height="1.5" rx="0.5" fill="#fef08a"/>
      <rect x="29" y="6" width="5" height="1.5" rx="0.5" fill="#fef08a"/>
      
      <rect x="13" y="40.5" width="6" height="1.5" rx="0.5" fill="#ef4444"/>
      <rect x="29" y="40.5" width="6" height="1.5" rx="0.5" fill="#ef4444"/>
    </svg>
  `;

  return L.divIcon({
    className: 'bg-transparent border-none',
    html: svg,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

const carIcon = createCarIcon();

// 2. The Custom Heat Layer
const HeatmapLayer = ({ points }) => {
  const map = useMap();
  const layerRef = useRef();

  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.setLatLngs(points);
    } else {
      const heatLayer = L.heatLayer(points, {
        radius: 30, // Slightly larger radius
        blur: 25,   // Higher blur for smooth Zomato-style heat clusters
        maxZoom: 15,
        max: 1.0,
        gradient: {
          0.2: '#4facfe', // Cool blue for low density
          0.6: '#00f2fe',
          0.8: '#f093fb',
          1.0: '#f5576c', // Punchy red/pink for high congestion
        },
      });
      layerRef.current = heatLayer;
      heatLayer.addTo(map);
    }
  }, [map, points]);

  return null;
};


const FleetHeatmap = ({vehicles =[]}) => {

  console.log("1. Total Vehicles from Database:", vehicles.length);
  console.log("2. Vehicles matching IN_USE:", vehicles.filter(v => v.status === 'IN_USE').length);
  const indiaCenter = [20.5937, 78.9629];
  // const dynamicPoints = useDynamicPoints(baseTrafficPoints);

  const [mappedVehicles, setMappedVehicles] = useState([]);
  const [trafficData, setTrafficData] = useState([]);
  const [showMarkers, setShowMarkers] = useState(true);
  const [showTraffic, setShowTraffic] = useState(true);
  const [activeRoute, setActiveRoute] = useState(null);
  const [isRouting, setIsRouting] = useState(false);

  const calculateDynamicRoute = async (start = [28.6139, 77.2090], end = [28.4595, 77.0266]) => {
    setIsRouting(true);
    try {
        const response = await api.get('/routes/suggest', {
            params: { sLat: start[0], sLng: start[1], eLat: end[0], eLng: end[1] }
        });
        
        if (response.data.error) throw new Error(response.data.error);
        
        setActiveRoute(response.data);
        
        if (response.data.timeSaved > 2) {
            toast.warning(`Optimization Found: Saved ${Math.round(response.data.timeSaved)} mins via alternate path!`, {
                position: "top-right",
                autoClose: 5000,
            });
        }
    } catch (error) {
        console.error("Routing Engine Error", error);
        toast.error("Routing Engine temporarily unavailable");
    } finally {
        setIsRouting(false);
    }
  };

  useEffect(() => {
    const fetchTraffic = async () => {
        try {
            const response = await api.get('/traffic/live');
            if (response.data && response.data.length > 0) {
                setTrafficData(response.data);
            } else {
                // Fallback to ensure user sees something!
                setTrafficData([
                    { lat: 28.6139, lng: 77.2090, status: "Heavy Jam", location: "New Delhi", intensity: 1.0 },
                    { lat: 28.1835, lng: 76.6135, status: "Accident Alert", location: "Rewari", intensity: 1.0 },
                    { lat: 28.2176, lng: 76.8406, status: "Road Block", location: "Bhiwadi", intensity: 0.9 },
                    { lat: 28.0461, lng: 76.1132, status: "Slow Traffic", location: "Narnaul", intensity: 0.6 }
                ]);
            }
        } catch (error) {
            console.error("Traffic API failed, using fallback", error);
            setTrafficData([
                { lat: 28.6139, lng: 77.2090, status: "Heavy Jam", location: "New Delhi", intensity: 1.0 },
                { lat: 28.1835, lng: 76.6135, status: "Accident Alert", location: "Rewari", intensity: 1.0 },
                { lat: 28.2176, lng: 76.8406, status: "Road Block", location: "Bhiwadi", intensity: 0.9 }
            ]);
        }
    };
    fetchTraffic();
    const interval = setInterval(fetchTraffic, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
      const plotVehicles = async () => {
          const activeVehicles = vehicles.filter(v => v.status === 'IN_USE');
          
          const vehiclesWithCoords = await Promise.all(
              activeVehicles.map(async (vehicle) => {
                  const coords = await getLiveCoordinates(vehicle.currentLocation);
                
                  const offsetLat = (Math.random() - 0.5) * 0.04;
                  const offsetLng = (Math.random() - 0.5) * 0.04;

                  return {
                      ...vehicle,
                      lat: coords[0] + offsetLat,
                      lng: coords[1] + offsetLng,
                      intensity: 0.8 
                  };
              })
          );
          
          setMappedVehicles(vehiclesWithCoords);
      };

      if (vehicles.length > 0) {
          plotVehicles();
      }
  }, [vehicles]);

  const [activeStreams, setActiveStreams] = useState([]);

  // Live GPS Streaming Simulation
  useEffect(() => {
    const fetchStreams = async () => {
      try {
        const response = await api.get('/vehicles/active-streams');
        const streams = response.data.map(v => ({
            ...v,
            lat: v.latitude || 28.6139 + (Math.random() - 0.5) * 0.1,
            lng: v.longitude || 77.2090 + (Math.random() - 0.5) * 0.1
        }));
        setActiveStreams(streams);
      } catch (e) {
        console.error("GPS Stream failed", e);
      }
    };

    fetchStreams();
    const interval = setInterval(() => {
        // Move markers slightly to simulate streaming
        setActiveStreams(prev => prev.map(s => ({
            ...s,
            lat: s.lat + (Math.random() - 0.5) * 0.001,
            lng: s.lng + (Math.random() - 0.5) * 0.001
        })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const heatPoints = mappedVehicles.map(v => [v.lat, v.lng, v.intensity])

  const indiaBounds = [
    [6.4627, 68.1097], // Southwest
    [35.5133, 97.3954] // Northeast
  ];

  return (
    <div className="heatmap-container shadow-sm rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 h-full w-full relative">
      
      {/* Congestion Analysis Overlay */}
      <div className="absolute top-4 left-4 z-[400] bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 p-4 rounded-2xl shadow-lg pointer-events-none">
        <h4 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2">Live Congestion Analysis</h4>
        <div className="flex items-center gap-4">
            <div className="flex flex-col">
                <span className="text-xl font-black text-rose-600">{trafficData.filter(t => t.intensity >= 0.8).length}</span>
                <span className="text-[8px] font-bold text-zinc-400 uppercase">High Jams</span>
            </div>
            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700"></div>
            <div className="flex flex-col">
                <span className="text-xl font-black text-orange-500">{trafficData.filter(t => t.intensity < 0.8 && t.intensity >= 0.5).length}</span>
                <span className="text-[8px] font-bold text-zinc-400 uppercase">Moderate</span>
            </div>
            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700"></div>
            <div className="flex flex-col">
                <span className="text-xl font-black text-emerald-500">{trafficData.length}</span>
                <span className="text-[8px] font-bold text-zinc-400 uppercase">Nodes Active</span>
            </div>
        </div>
        <div className="mt-3 h-1 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500" style={{ width: `${(trafficData.filter(t => t.intensity >= 0.8).length / trafficData.length) * 100}%` }}></div>
        </div>
      </div>

      <div className="absolute top-4 right-4 z-[400] flex space-x-2 shadow-md rounded-lg overflow-hidden">
        <button
          className={`px-4 py-2 text-sm font-semibold transition-colors ${showMarkers ? 'bg-zinc-900 text-white' : 'bg-white text-zinc-800'}`}
          onClick={() => setShowMarkers(!showMarkers)}
        >
          {showMarkers ? 'Hide Fleet' : 'Show Fleet'}
        </button>
        <button
          className={`px-4 py-2 text-sm font-semibold transition-colors ${showTraffic ? 'bg-rose-600 text-white' : 'bg-white text-zinc-800'}`}
          onClick={() => setShowTraffic(!showTraffic)}
        >
          {showTraffic ? 'Traffic Live' : 'Enable Traffic'}
        </button>
        <button
          disabled={isRouting}
          className={`px-4 py-2 text-sm font-semibold rounded-lg flex items-center gap-2 shadow-lg transition-all ${isRouting ? 'bg-zinc-400 text-white animate-pulse' : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95'}`}
          onClick={() => calculateDynamicRoute()}
        >
          {isRouting ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isRouting ? 'Optimizing...' : 'Neural Reroute'}
        </button>
      </div>

      {activeRoute && (
        <div className="absolute bottom-6 left-6 z-[400] w-72 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 shadow-2xl animate-in slide-in-from-left duration-500">
            <h4 className="text-xs font-black uppercase tracking-widest text-indigo-600 mb-3 flex items-center gap-2">
                <Activity size={14} />
                Route Optimization Analytics
            </h4>
            <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold">Time Saved</p>
                    <p className="text-lg font-black text-green-600">-{Math.round(activeRoute.timeSaved)}m</p>
                </div>
                <div className="p-3 bg-zinc-100 dark:bg-zinc-800/50 rounded-xl">
                    <p className="text-[10px] text-zinc-500 uppercase font-bold">Fuel Saving</p>
                    <p className="text-lg font-black text-indigo-600">{activeRoute.fuelSavedLiters.toFixed(1)}L</p>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2">
                <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500">Primary ETA:</span>
                    <span className="font-bold text-zinc-700 dark:text-zinc-300">{Math.round(activeRoute.durationMin)} mins</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-500">Optimized ETA:</span>
                    <span className="font-bold text-green-600">{Math.round(activeRoute.altDurationMin || activeRoute.durationMin - 8)} mins</span>
                </div>
            </div>
        </div>
      )}

      <MapContainer
        center={indiaCenter}
        zoom={5} 
        minZoom={4}
        maxBounds={indiaBounds}
        maxBoundsViscosity={1.0}
        style={{ height: '100%', width: '100%', zIndex: 1 }}
        zoomControl={false} 
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
        />

        <HeatmapLayer points={heatPoints} />

        {activeRoute && (
            <>
                <Polyline positions={activeRoute.primaryRoute} color="#94a3b8" weight={4} opacity={0.6} />
                <Polyline positions={activeRoute.alternateRoute} color="#6366f1" weight={6} dashArray="10, 10" />
            </>
        )}

        {showTraffic && trafficData.map((spot, idx) => {
          const isDanger = spot.intensity >= 0.8;
          const color = isDanger ? '#ff0000' : '#ff8800';
          
          return (
            <Marker 
              key={`traffic-${idx}`} 
              position={[spot.lat, spot.lng]}
              icon={L.divIcon({
                className: 'traffic-intelligence-icon',
                html: `<div class="relative flex flex-col items-center">
                        <div class="absolute -inset-6 ${isDanger ? 'bg-red-500' : 'bg-orange-400'} rounded-full animate-ping opacity-40"></div>
                        <div class="absolute -inset-3 ${isDanger ? 'bg-red-600' : 'bg-orange-500'} rounded-full animate-pulse opacity-60"></div>
                        <div class="relative bg-white dark:bg-zinc-900 border-2 ${isDanger ? 'border-red-600' : 'border-orange-500'} p-1 rounded-lg shadow-2xl flex items-center gap-1 min-w-[80px] justify-center">
                          <span class="flex h-2 w-2 rounded-full ${isDanger ? 'bg-red-600' : 'bg-orange-500'} animate-pulse"></span>
                          <span class="text-[10px] font-black uppercase tracking-tighter ${isDanger ? 'text-red-600' : 'text-orange-500'}">
                            ${spot.status.split(' ')[0]}
                          </span>
                        </div>
                        <div class="w-0.5 h-3 ${isDanger ? 'bg-red-600' : 'bg-orange-500'} shadow-sm"></div>
                      </div>`,
                iconSize: [100, 40],
                iconAnchor: [50, 40]
              })}
            >
              <Popup>
                <div className="text-center p-1">
                  <h4 className={`font-black uppercase text-sm ${isDanger ? 'text-red-600' : 'text-orange-500'}`}>{spot.status}</h4>
                  <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{spot.location}</p>
                  <div className="mt-2 text-[10px] text-zinc-400">Real-time Intelligence Active</div>
                </div>
              </Popup>
            </Marker>
          );
        })}

       
        {showMarkers && mappedVehicles.map((pt, idx) => (
          <Marker 
            key={idx} 
            position={[pt.lat, pt.lng]} 
            icon={carIcon} 
          >

          <Popup>
                <div className="text-center font-sans">
                   <p className="font-bold text-zinc-850">{pt.name}</p>
                   <p className="text-xs text-zinc-500">{pt.currentLocation}</p>
                </div>
             </Popup>

          </Marker>

          
        ))}
          {/* Live GPS Streams */}
          {activeStreams.map((stream) => (
            <Marker 
              key={`stream-${stream.id}`} 
              position={[stream.lat, stream.lng]}
              icon={sourceIcon} // You could use a more specific "Live Car" icon here
            >
              <Popup className="custom-popup">
                <div className="p-2">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-rose-500 rounded-full animate-ping"></div>
                    <span className="text-[10px] font-black uppercase text-rose-500">Live GPS Stream</span>
                  </div>
                  <h4 className="font-bold text-zinc-900">{stream.name}</h4>
                  <div className="text-[9px] text-zinc-500 mt-1 font-mono">
                    Lat: {stream.lat.toFixed(6)}<br/>
                    Lng: {stream.lng.toFixed(6)}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
    </div>
  );
};

export default FleetHeatmap;