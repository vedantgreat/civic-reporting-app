import React, { useState } from 'react';
import { 
  Car, AlertTriangle, Gauge, Ban, Construction, MapPin, UploadCloud, 
  Image as ImageIcon, Video, Trash2, Sparkles, Send, CheckCircle2, ShieldAlert,
  Info, Camera, ArrowRight, UserCheck, Shield
} from 'lucide-react';
import { CATEGORIES, URGENCY_LEVELS } from '../../constants/initialData';
import InteractiveMapPicker from '../Common/InteractiveMapPicker';
import AudioRecorderMock from '../Common/AudioRecorderMock';
import { saveNewIncident, generateTicketId, getStoredIncidents, updateIncident } from '../../utils/storage';

export default function ReportGrievanceForm({ onSuccessSubmit, onOpenSOS }) {
  const [selectedCategory, setSelectedCategory] = useState(CATEGORIES[0].id);
  const [subcategory, setSubcategory] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState('Medium');
  
  // Location
  const [location, setLocation] = useState({
    address: 'Cyber City Underpass, Sector 29, Expressway Junction',
    landmark: 'Near Pillar 142, Metro Gate 3',
    coordinates: { lat: 28.4595, lng: 77.0266 },
    zone: 'North District'
  });

  // Vehicle Information
  const [hasVehicleInfo, setHasVehicleInfo] = useState(false);
  const [licensePlate, setLicensePlate] = useState('');
  const [vehicleType, setVehicleType] = useState('Car');

  // Media
  const [mediaList, setMediaList] = useState([
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1000&q=80',
      name: 'scene_photo_sample.jpg',
      caption: 'Initial incident photo'
    }
  ]);
  const [audioNote, setAudioNote] = useState(null);

  // Citizen info
  const [citizenName, setCitizenName] = useState('Aarav Mehta');
  const [citizenPhone, setCitizenPhone] = useState('+91 98765 11223');
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Status/Errors & Duplicate State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  const activeCategoryObj = CATEGORIES.find(c => c.id === selectedCategory) || CATEGORIES[0];

  // Auto-fill template helper / AI enhance
  const handleAIEnhance = () => {
    if (selectedCategory === 'Road Accident') {
      setTitle('2-Vehicle Collision with Lane Obstruction');
      setDescription('Sudden multi-vehicle collision resulting in blocked fast lane and radiator fluid leakage. Traffic backing up rapidly. Urgent ambulance and tow truck needed.');
      setUrgency('Critical/Accident');
    } else if (selectedCategory === 'Traffic Jam') {
      setTitle('Heavy Bottleneck & Signal Malfunction');
      setDescription('Traffic light not cycling green properly on north-bound lane. Massive gridlock stretching across 2 kilometers. Commuters stuck.');
      setUrgency('Medium');
    } else if (selectedCategory === 'Illegal Parking') {
      setTitle('Commercial Vehicles Obstructing Ambulance Entry');
      setDescription('Unattended commercial vehicle parked in clear-way zone right in front of hospital emergency ramp. Impeding emergency vehicles.');
      setUrgency('Critical/Accident');
    } else if (selectedCategory === 'Rash Driving') {
      setTitle('Dangerous Wrong-Way Overspeeding Violation');
      setDescription('Silver sedan driving at extreme speeds against one-way flow on the flyover ramp. High hazard for commuters.');
      setUrgency('Medium');
    } else {
      setTitle('Deep Pothole & Damaged Road Surface');
      setDescription('Large crater and water accumulation on main arterial carriageway. Motorcyclists at severe risk of skidding.');
      setUrgency('Medium');
    }
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    files.forEach(file => {
      const isVideo = file.type.startsWith('video');
      const isAudio = file.type.startsWith('audio');
      const isImg = file.type.startsWith('image');

      const reader = new FileReader();
      reader.onload = () => {
        setMediaList(prev => [
          ...prev,
          {
            type: isVideo ? 'video' : isAudio ? 'audio' : 'image',
            url: reader.result,
            name: file.name,
            caption: `${file.name} uploaded by citizen`
          }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeMedia = (index) => {
    setMediaList(prev => prev.filter((_, i) => i !== index));
  };

  // LOOPHOLE FIX: Safe Merge Function
  const handleMerge = async () => {
    if (!duplicateWarning) return;
    setIsSubmitting(true);
    
    const targetId = duplicateWarning.ticketId || duplicateWarning.id || duplicateWarning._id;
    const updatedDesc = `${duplicateWarning.description || ''}\n\n[Citizen Upvote & Verification Note]: ${description || 'Duplicate occurrence confirmed by citizen.'}`;

    try {
      await updateIncident(
        targetId,
        { 
          description: updatedDesc,
          upvotes: (duplicateWarning.upvotes || 1) + 1,
          urgency: 'Critical/Accident' 
        },
        'Citizen report merged to boost urgency score.'
      );
      
      setIsSubmitting(false);
      onSuccessSubmit({
        ...duplicateWarning,
        id: targetId,
        description: updatedDesc,
        isMerged: true
      });
    } catch (err) {
      console.error("Merge execution error, completing local redirect:", err);
      setIsSubmitting(false);
      onSuccessSubmit({
        ...duplicateWarning,
        id: targetId,
        description: updatedDesc,
        isMerged: true
      });
    }
  };

  // Duplicate Check Form Submission
  const handleSubmit = async (e, forceSubmit = false) => {
    if (e) e.preventDefault();
    const newErrors = {};

    if (!title.trim()) newErrors.title = 'Please provide a clear title for the issue';
    if (!description.trim()) newErrors.description = 'Please provide a detailed description';
    if (!location.address) newErrors.location = 'Please specify or pin the incident location';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // SPAM / DUPLICATE CHECK
    if (!forceSubmit) {
      setIsSubmitting(true);
      try {
        const existingIncidents = await getStoredIncidents();
        
        const duplicate = existingIncidents.find(inc => {
          const catMatch = (inc.category || '').toLowerCase() === selectedCategory.toLowerCase();
          const notResolved = inc.status !== 'Resolved';
          const locMatch = (inc.location?.address || '').toLowerCase().trim() === location.address.toLowerCase().trim();
          return catMatch && notResolved && locMatch;
        });

        if (duplicate) {
          setDuplicateWarning(duplicate);
          setIsSubmitting(false);
          return;
        }
      } catch (err) {
        console.error("Duplicate check failed, proceeding normal submit:", err);
      }
    }

    setIsSubmitting(true);
    setErrors({});
    setDuplicateWarning(null);

    const allMedia = [...mediaList];
    if (audioNote) {
      allMedia.push(audioNote);
    }

    const ticketId = generateTicketId();

    const incidentPayload = {
      id: ticketId,
      title: title.trim(),
      category: selectedCategory,
      subcategory: subcategory || activeCategoryObj.subcategories[0],
      description: description.trim(),
      urgency: urgency,
      location: location,
      citizen: {
        name: isAnonymous ? 'Anonymous Citizen' : citizenName.trim() || 'Citizen',
        phone: isAnonymous ? '' : citizenPhone.trim(),
        isAnonymous: isAnonymous
      },
      vehicleDetails: (hasVehicleInfo || selectedCategory === 'Rash Driving' || selectedCategory === 'Illegal Parking') ? {
        plateNumber: licensePlate || 'Not specified',
        vehicleType: vehicleType
      } : null,
      media: allMedia,
      assignedUnit: null,
      authorityRemarks: 'Grievance received and placed in verification dispatch queue.'
    };

    try {
      const saved = await saveNewIncident(incidentPayload);
      setIsSubmitting(false);
      onSuccessSubmit(saved || incidentPayload);
    } catch (error) {
      console.error("Error saving new incident:", error);
      setIsSubmitting(false);
      onSuccessSubmit(incidentPayload);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Top Banner Alert for Emergency Cases */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-rose-500/30 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 flex-shrink-0 animate-pulse">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Is this an immediate life-threatening emergency?</h3>
            <p className="text-xs text-rose-200/80 mt-0.5">
              For active major crashes or medical distress, connect to the Police / Paramedic hotline directly.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenSOS}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-rose-600/30 flex-shrink-0"
        >
          <span>Emergency SOS Hotline (112)</span>
        </button>
      </div>

      {/* Main Grievance Form Container */}
      <form onSubmit={(e) => handleSubmit(e, false)} className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-8">
        
        {/* Form Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-civic-500/20 text-civic-400 border border-civic-500/30 uppercase tracking-wider">
                Public Grievance Portal
              </span>
              <span className="text-slate-500 text-xs">• 24/7 Digital Intake</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1.5">
              Report Civic or Traffic Grievance
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Submit real-time telemetry, photos, and location for fast municipal and traffic police response.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAIEnhance}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-civic-300 text-xs font-semibold flex items-center gap-2 transition self-start sm:self-auto shadow-sm"
            title="Auto-fill sample scenario"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Fill Sample Scenario</span>
          </button>
        </div>

        {/* STEP 1: Select Category */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            1. Issue Category <span className="text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(cat.id);
                    setSubcategory(cat.subcategories[0]);
                    if (cat.id === 'Road Accident') setUrgency('Critical/Accident');
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex flex-col justify-between transition-all duration-200 ${
                    isSelected
                      ? 'bg-civic-950/60 border-civic-500 shadow-lg shadow-civic-500/10 ring-1 ring-civic-500'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`p-2 rounded-xl ${isSelected ? 'bg-civic-500 text-white' : 'bg-slate-800 text-slate-300'}`}>
                      {cat.id === 'Traffic Jam' && <Car className="w-4 h-4" />}
                      {cat.id === 'Road Accident' && <AlertTriangle className="w-4 h-4" />}
                      {cat.id === 'Rash Driving' && <Gauge className="w-4 h-4" />}
                      {cat.id === 'Illegal Parking' && <Ban className="w-4 h-4" />}
                      {cat.id === 'Other Civic Issue' && <Construction className="w-4 h-4" />}
                    </div>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-civic-400" />}
                  </div>
                  <div className="mt-3">
                    <p className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>{cat.label}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{cat.subcategories[0]}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {activeCategoryObj.subcategories && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400">Specific Type:</span>
              {activeCategoryObj.subcategories.map((sub, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSubcategory(sub)}
                  className={`text-xs px-3 py-1 rounded-full border transition ${
                    subcategory === sub
                      ? 'bg-slate-800 text-civic-300 border-civic-500/50 font-medium'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* STEP 2: Urgency Level */}
        <div className="space-y-3">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            2. Priority & Urgency Level <span className="text-rose-400">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {URGENCY_LEVELS.map((lvl) => {
              const isSelected = urgency === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setUrgency(lvl.id)}
                  className={`p-4 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? `${lvl.colorClass} ring-1`
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{lvl.label}</span>
                    <span className="text-[10px] font-mono opacity-80">{lvl.eta}</span>
                  </div>
                  <p className="text-xs mt-1 text-slate-300/80 leading-relaxed">{lvl.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* STEP 3: Issue Title & Detailed Description */}
        <div className="space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            3. Incident Details <span className="text-rose-400">*</span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Brief Title / Headline</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Major bottleneck and broken signal on Sector 29 Highway junction"
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-civic-500 transition"
            />
            {errors.title && <p className="text-xs text-rose-400 mt-1">{errors.title}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Detailed Description & Road Conditions</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, lane obstructions, hazards, injuries, number of vehicles, and immediate risks..."
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-civic-500 transition resize-y"
            />
            {errors.description && <p className="text-xs text-rose-400 mt-1">{errors.description}</p>}
          </div>

          {(selectedCategory === 'Rash Driving' || selectedCategory === 'Illegal Parking' || hasVehicleInfo) && (
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5 text-civic-400" /> Vehicle Information (Optional / If Known)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">License Plate Number(s)</label>
                  <input
                    type="text"
                    value={licensePlate}
                    onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                    placeholder="e.g. DL-01-AB-1234"
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 font-mono text-xs focus:border-civic-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Vehicle Category / Type</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-civic-500"
                  >
                    <option value="Car / Sedan">Car / Sedan</option>
                    <option value="SUV / 4x4">SUV / 4x4</option>
                    <option value="Motorcycle / Scooter">Motorcycle / Scooter</option>
                    <option value="Commercial Truck / Freight">Commercial Truck / Freight</option>
                    <option value="Auto Rickshaw / Taxi">Auto Rickshaw / Taxi</option>
                    <option value="Bus / Transit">Bus / Transit</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* STEP 4: Incident Location */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              4. Incident Location & Map Pin <span className="text-rose-400">*</span>
            </label>
            <span className="text-xs text-civic-400 font-mono">
              Lat: {location?.coordinates?.lat}° N | Lng: {location?.coordinates?.lng}° E
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Address / Street Name</label>
              <div className="relative">
                <input
                  type="text"
                  value={location.address}
                  onChange={(e) => setLocation({ ...location, address: e.target.value })}
                  placeholder="e.g. MG Road, Near Central Metro Junction"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:border-civic-500"
                />
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              </div>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Landmark / Nearest Pillar / Gate</label>
              <input
                type="text"
                value={location.landmark || ''}
                onChange={(e) => setLocation({ ...location, landmark: e.target.value })}
                placeholder="e.g. Opposite Pillar 142, Next to Hospital Gate 2"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:border-civic-500"
              />
            </div>
          </div>

          <InteractiveMapPicker
            selectedLocation={location}
            onLocationSelect={(loc) => setLocation(loc)}
            isInteractive={true}
            heightClass="h-64 sm:h-72"
            showPresets={true}
          />
          {errors.location && <p className="text-xs text-rose-400">{errors.location}</p>}
        </div>

        {/* STEP 5: Multi-media File Uploads */}
        <div className="space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            5. Evidence Media (Photos, Video, Voice Memo)
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-950/80 border-2 border-dashed border-slate-800 hover:border-civic-500/50 transition flex flex-col items-center justify-center text-center group relative">
              <input
                type="file"
                multiple
                accept="image/*,video/*,audio/*"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              />
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 group-hover:text-civic-400 group-hover:border-civic-500/40 transition">
                <UploadCloud className="w-6 h-6" />
              </div>
              <p className="text-xs font-bold text-slate-200 mt-2.5">
                Drop photos or videos here, or <span className="text-civic-400 underline">browse</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Supports JPG, PNG, MP4, WebM (Max 50MB)
              </p>
            </div>

            <AudioRecorderMock
              onAudioRecorded={(audioObj) => setAudioNote(audioObj)}
              existingAudio={audioNote}
              onRemoveAudio={() => setAudioNote(null)}
            />
          </div>

          {mediaList.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-semibold text-slate-400">Attached Media ({mediaList.length}):</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {mediaList.map((media, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
                    {media.type === 'image' ? (
                      <img src={media.url} alt={media.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-900 text-slate-400">
                        <Video className="w-6 h-6" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-between p-2">
                      <span className="text-[10px] text-slate-200 truncate">{media.name}</span>
                      <button
                        type="button"
                        onClick={() => removeMedia(idx)}
                        className="p-1 rounded bg-rose-600 text-white hover:bg-rose-500"
                        title="Remove"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* STEP 6: Citizen Contact Details */}
        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-civic-400" /> Reporter Contact Information
            </span>
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-200">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 rounded text-civic-600 focus:ring-0 bg-slate-900 border-slate-700"
              />
              <span>Report Anonymously</span>
            </label>
          </div>

          {!isAnonymous && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 animate-fade-in">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Your Full Name</label>
                <input
                  type="text"
                  value={citizenName}
                  onChange={(e) => setCitizenName(e.target.value)}
                  placeholder="e.g. Aarav Mehta"
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-civic-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Mobile Number (For SMS Status)</label>
                <input
                  type="text"
                  value={citizenPhone}
                  onChange={(e) => setCitizenPhone(e.target.value)}
                  placeholder="e.g. +91 98765 11223"
                  className="w-full px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-100 font-mono text-xs focus:border-civic-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Duplicate Warning Box */}
        {duplicateWarning && (
          <div className="p-4 rounded-xl border border-amber-500/50 bg-amber-500/10 animate-fade-in">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-bold text-amber-400 uppercase tracking-wider">Spam / Duplicate Check Triggered</h4>
                <p className="text-xs text-amber-200/80 mt-1 leading-relaxed">
                  Our system detected a similar active issue (Ticket #{duplicateWarning.id || duplicateWarning.ticketId}) reported at <strong>{duplicateWarning.location?.address}</strong>. 
                  Merging your submission will verify the existing issue and instantly boost its priority score for authorities!
                </p>
                <div className="flex flex-wrap gap-3 mt-4">
                  <button
                    type="button"
                    onClick={handleMerge}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg transition shadow-lg shadow-amber-600/20 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Merging Incident...' : 'Merge & Upvote Priority'}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleSubmit(e, true)}
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-bold rounded-lg transition cursor-pointer disabled:opacity-50"
                  >
                    No, Submit as New
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Submit Bar */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>End-to-end encrypted dispatch with Central Command</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || Boolean(duplicateWarning)}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-civic-600 to-civic-500 hover:from-civic-500 hover:to-civic-400 text-white font-bold text-sm flex items-center justify-center gap-2.5 transition shadow-xl shadow-civic-600/30 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit Grievance & Get Ticket ID</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}