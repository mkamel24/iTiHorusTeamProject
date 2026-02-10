import React, { useEffect, useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import { User, RouteResult } from '../types';
import { api } from '../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Props {
  user: User;
  setUser: (u: User | null) => void;
}

const MapNavigator: React.FC<Props> = ({ user, setUser }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  
  // Layers
  const layers = useRef({
    user: new L.LayerGroup(),
    colleges: new L.LayerGroup(),
    route: new L.LayerGroup(),
    micro: new L.LayerGroup(), // Housing & Services
  });

  const [step, setStep] = useState(1);
  const [userLoc, setUserLoc] = useState<{lat: number, lng: number} | null>(null);
  const [filteredColleges, setFilteredColleges] = useState<any[]>([]);
  const [selectedCollege, setSelectedCollege] = useState<any>(null);
  const [macroRoute, setMacroRoute] = useState<any>(null); // To Hub
  const [microData, setMicroData] = useState<any>(null); // Housing info

  // Keep track of step in ref for event handlers
  const stepRef = useRef(step);
  useEffect(() => { stepRef.current = step; }, [step]);

  // Init Map
  useEffect(() => {
    if (!mapContainer.current || mapInstance.current) return;

    mapInstance.current = L.map(mapContainer.current, { zoomControl: false }).setView([30.0444, 31.2357], 10); // Cairo default
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© EduRoute'
    }).addTo(mapInstance.current);
    L.control.zoom({ position: 'bottomright' }).addTo(mapInstance.current);

    layers.current.user.addTo(mapInstance.current);
    layers.current.colleges.addTo(mapInstance.current);
    layers.current.route.addTo(mapInstance.current);
    layers.current.micro.addTo(mapInstance.current);

    // Layer Controls
    const overlays = {
        "User Location": layers.current.user,
        "Colleges (Academic)": layers.current.colleges,
        "Travel Route": layers.current.route,
        "Housing & Services": layers.current.micro
    };
    L.control.layers({}, overlays, { position: 'topright' }).addTo(mapInstance.current);

    // Click Handler (Only active in Step 1)
    mapInstance.current.on('click', (e) => {
      if (stepRef.current === 1) {
        setUserLoc(e.latlng);
        layers.current.user.clearLayers();
        L.marker(e.latlng, {
          icon: L.divIcon({
            className: 'bg-blue-600 border-4 border-white rounded-full w-5 h-5 shadow-xl',
            iconSize: [20, 20]
          })
        }).bindPopup("Your Location").addTo(layers.current.user).openPopup();
      }
    });
  }, []);

  // Step 2: Fetch & Display Colleges (Academic Filter)
  useEffect(() => {
    if (step === 2 && filteredColleges.length === 0) {
        api.get(`/api/colleges/filter?score=${user.score}`).then(data => {
            setFilteredColleges(data);
            layers.current.colleges.clearLayers();

            const bounds = L.latLngBounds([]);
            
            data.forEach((c: any) => {
                if(c.lat && c.lng) {
                    const latlng = [c.lat, c.lng] as L.LatLngTuple;
                    bounds.extend(latlng);
                    const marker = L.marker(latlng, {
                        icon: L.divIcon({
                            html: '🏛️',
                            className: 'bg-white text-2xl border border-gray-300 rounded-full w-10 h-10 flex items-center justify-center shadow-lg',
                            iconSize: [40, 40],
                            iconAnchor: [20, 20]
                        })
                    }).addTo(layers.current.colleges);

                    marker.on('click', () => {
                        setSelectedCollege(c);
                        // Reset subsequent steps if changed
                        setMacroRoute(null);
                        setMicroData(null);
                        setStep(2); // Stay on step 2 technically until they confirm
                        marker.bindPopup(`
                            <div class="font-cairo text-center">
                                <b class="text-horus-blue text-lg">${c.name}</b><br/>
                                <span class="text-gray-500">${c.university_name}</span><br/>
                                <hr class="my-1"/>
                                Fees: ${c.fees} EGP<br/>
                                Score: ${c.min_score}%
                            </div>
                        `).openPopup();
                    });
                }
            });

            if(data.length > 0 && mapInstance.current) {
                mapInstance.current.fitBounds(bounds.pad(0.1));
            } else {
                alert("No colleges found for your score!");
            }
        });
    }
  }, [step, user.score]);

  // Handle Macro Routing (Step 3 Trigger)
  const handleMacroRoute = async () => {
    if(!userLoc || !selectedCollege) return;
    try {
        const res = await api.get(`/api/routing/macro?lat=${userLoc.lat}&lng=${userLoc.lng}&university_id=${selectedCollege.university_id}`);
        if(res.found) {
            setMacroRoute(res);
            layers.current.route.clearLayers();
            
            // Draw Route
            const line = L.geoJSON(res.geometry, {
                style: { color: '#002b5c', weight: 5, opacity: 0.8 }
            }).addTo(layers.current.route);

            // Add Bus Hub Marker
            if(res.hub) {
                L.marker([res.hub.lat, res.hub.lng], {
                    icon: L.divIcon({
                        html: '🚌',
                        className: 'bg-orange-500 rounded-full w-8 h-8 flex items-center justify-center border-2 border-white shadow-md text-lg',
                        iconSize: [32, 32]
                    })
                }).bindPopup(`<b>Bus Hub: ${res.hub.name}</b>`).addTo(layers.current.route);
            }

            mapInstance.current?.fitBounds(line.getBounds().pad(0.1));
            setStep(3);
        } else {
            alert("Could not calculate route to this university.");
        }
    } catch(e) {
        alert("Routing failed.");
    }
  };

  // Handle Micro Livability (Step 4 Trigger)
  const handleMicroLivability = async () => {
    if(!selectedCollege) return;
    try {
        const res = await api.get(`/api/housing/info?university_id=${selectedCollege.university_id}`);
        if(res.found) {
            setMicroData(res);
            layers.current.micro.clearLayers();

            // Zoom to Housing
            if(res.housing) {
                const hLat = res.housing.lat;
                const hLng = res.housing.lng;
                mapInstance.current?.setView([hLat, hLng], 15);

                // Housing Marker
                L.marker([hLat, hLng], {
                     icon: L.divIcon({
                        html: '🏠',
                        className: 'bg-green-600 text-white rounded-full w-10 h-10 flex items-center justify-center border-2 border-white shadow-xl text-xl',
                        iconSize: [40, 40]
                    })
                }).bindPopup(`<b>Student Housing</b><br>${res.housing.name}`).addTo(layers.current.micro);

                // Services Markers & Lines
                res.services.forEach((s: any) => {
                    let icon = '📍';
                    if(s.type === 'Mosque') icon = '🕌';
                    if(s.type === 'Market') icon = '🛒';
                    if(s.type === 'Pharmacy') icon = '💊';

                    L.marker([s.lat, s.lng], {
                        icon: L.divIcon({
                            html: icon,
                            className: 'bg-white rounded-full w-8 h-8 flex items-center justify-center border border-gray-200 shadow text-lg',
                            iconSize: [32, 32]
                        })
                    }).bindPopup(`${s.type}: ${s.name}<br>Dist: ${Math.round(s.distance_m)}m`).addTo(layers.current.micro);

                    // Draw walking line (dashed)
                    L.polyline([[hLat, hLng], [s.lat, s.lng]], {
                        color: 'gray', dashArray: '5, 10', weight: 2
                    }).addTo(layers.current.micro);
                });
            }
            setStep(4);
        } else {
            alert("No housing data found for this university.");
        }
    } catch (e) {
        alert("Failed to load housing info.");
    }
  };

  const saveFinalDecision = async () => {
      try {
          await api.post('/api/choices', {
              college_id: selectedCollege.id,
              hub_id: macroRoute?.hub?.id,
              route_data: macroRoute,
              status: 'confirmed'
          });
          alert("Selection Saved Successfully!");
          window.location.hash = "/dashboard";
      } catch(e) {
          alert("Error saving.");
      }
  };

  return (
    <div className="h-screen flex flex-col font-cairo">
      <Navbar user={user} setUser={setUser} />
      <div className="flex-1 flex relative">
        
        {/* SIDEBAR CONTROL PANEL */}
        <div className="w-full md:w-[450px] bg-white shadow-2xl z-[1000] flex flex-col border-r border-gray-200 overflow-hidden">
            
            {/* Steps Indicator */}
            <div className="bg-horus-blue p-4 text-white">
                <h2 className="text-xl font-bold mb-4">Smart Decision Support</h2>
                <div className="flex justify-between items-center px-2">
                    {[1,2,3,4].map(s => (
                         <div key={s} className={`flex flex-col items-center gap-1 ${step >= s ? 'opacity-100' : 'opacity-40'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${step >= s ? 'bg-horus-gold text-white shadow-lg' : 'bg-blue-800 text-blue-300'}`}>
                                {s}
                            </div>
                            <span className="text-[10px] font-light uppercase tracking-widest">
                                {s===1 ? 'Loc' : s===2 ? 'Acad' : s===3 ? 'Travel' : 'Live'}
                            </span>
                         </div>
                    ))}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
                
                {/* STEP 1: LOCATION */}
                {step === 1 && (
                    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                        <h3 className="text-xl font-bold text-slate-800 mb-2">1. Your Location</h3>
                        <p className="text-sm text-slate-600 mb-4">
                            Click on the map to verify your residence. This ensures we calculate accurate travel times.
                        </p>
                        <div className={`p-4 rounded-xl border-2 transition-all ${userLoc ? 'border-green-400 bg-green-50' : 'border-dashed border-gray-300 bg-white'}`}>
                            {userLoc ? (
                                <div className="flex items-center gap-2 text-green-700 font-bold">
                                    <span>✅ Location Set</span>
                                </div>
                            ) : (
                                <div className="text-center text-gray-400 py-4">Waiting for map click...</div>
                            )}
                        </div>
                        <button 
                            disabled={!userLoc} 
                            onClick={() => setStep(2)} 
                            className="w-full mt-6 py-4 bg-horus-blue text-white rounded-xl font-bold text-lg hover:bg-blue-900 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                        >
                            Find Suitable Colleges &rarr;
                        </button>
                    </div>
                )}

                {/* STEP 2: ACADEMIC FILTER */}
                {step === 2 && (
                    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                        <h3 className="text-xl font-bold text-slate-800 mb-2">2. Academic Fit</h3>
                        <p className="text-sm text-slate-600 mb-4">
                            Showing colleges matching your score <b>({user.score}%)</b>. Select a college marker to see details.
                        </p>
                        
                        {selectedCollege ? (
                            <div className="bg-white p-4 rounded-xl border-l-4 border-horus-gold shadow-sm">
                                <h4 className="font-bold text-lg text-horus-blue">{selectedCollege.name}</h4>
                                <p className="text-sm text-gray-500 mb-3">{selectedCollege.university_name}</p>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div className="bg-gray-50 p-2 rounded">
                                        <span className="text-gray-400 text-xs block">Fees</span>
                                        <b>{selectedCollege.fees}</b>
                                    </div>
                                    <div className="bg-gray-50 p-2 rounded">
                                        <span className="text-gray-400 text-xs block">Duration</span>
                                        <b>{selectedCollege.study_years} Yrs</b>
                                    </div>
                                </div>
                            </div>
                        ) : (
                             <div className="text-center py-8 text-gray-400 italic bg-white rounded-xl border border-gray-200">
                                Select a marker on the map
                             </div>
                        )}

                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setStep(1)} className="px-4 py-3 bg-white border border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50">Back</button>
                            <button 
                                disabled={!selectedCollege} 
                                onClick={handleMacroRoute} 
                                className="flex-1 py-3 bg-horus-blue text-white rounded-xl font-bold hover:bg-blue-900 transition disabled:opacity-50 shadow-lg flex items-center justify-center gap-2"
                            >
                                Calculate Travel 🚗
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 3: MACRO TRAVEL */}
                {step === 3 && macroRoute && (
                    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                        <h3 className="text-xl font-bold text-slate-800 mb-2">3. Travel Analysis</h3>
                        <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 mb-4">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-xs font-bold text-blue-400 uppercase">Est. Travel Time</span>
                                <span className="text-2xl font-bold text-blue-900">{Math.round(macroRoute.time_min)} min</span>
                            </div>
                            <div className="w-full bg-blue-200 h-2 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full" style={{width: '60%'}}></div>
                            </div>
                            <div className="mt-2 text-xs text-blue-600">
                                Distance: {(macroRoute.distance_m/1000).toFixed(1)} km via {macroRoute.hub.name}
                            </div>
                        </div>

                        <p className="text-sm text-slate-600 mb-4">
                            Is this commute acceptable? If so, check the living conditions.
                        </p>

                        <div className="space-y-3">
                             <button 
                                onClick={handleMicroLivability} 
                                className="w-full py-4 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition shadow-lg flex items-center justify-center gap-2"
                            >
                                Check Livability & Housing 🏠
                            </button>
                             <button onClick={() => setStep(2)} className="w-full py-3 bg-white border border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-gray-50">
                                Choose Different College
                            </button>
                        </div>
                    </div>
                )}

                {/* STEP 4: MICRO LIVABILITY */}
                {step === 4 && microData && (
                    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                        <h3 className="text-xl font-bold text-slate-800 mb-2">4. Housing & Services</h3>
                        
                        <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-4">
                            <h4 className="font-bold text-green-700 flex items-center gap-2">
                                🏠 {microData.housing.name}
                            </h4>
                            <div className="mt-4 space-y-3">
                                {microData.services.map((s: any, i: number) => (
                                    <div key={i} className="flex justify-between items-center text-sm border-b border-gray-100 pb-2 last:border-0">
                                        <span className="flex items-center gap-2 text-slate-700">
                                            {s.type === 'Mosque' ? '🕌' : s.type === 'Market' ? '🛒' : '💊'} {s.type}
                                        </span>
                                        <span className="font-bold text-slate-900">{Math.round(s.distance_m)}m <span className="text-xs font-normal text-gray-400">walk</span></span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button 
                            onClick={saveFinalDecision} 
                            className="w-full py-4 bg-gradient-to-r from-horus-blue to-horus-gold text-white rounded-xl font-bold text-lg hover:shadow-xl transition transform hover:-translate-y-1"
                        >
                            Confirm & Save Selection ✅
                        </button>
                        <button onClick={() => setStep(3)} className="w-full mt-3 py-2 text-slate-500 font-bold hover:text-slate-800">
                            Back to Route
                        </button>
                    </div>
                )}

            </div>
        </div>

        {/* MAP CONTAINER */}
        <div ref={mapContainer} className="flex-1 h-full z-0" />
      </div>
    </div>
  );
};

export default MapNavigator;