export const CATEGORIES = [
  {
    id: 'Traffic Jam',
    label: 'Traffic Jam',
    icon: 'Car',
    color: 'amber',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    description: 'Heavy bottleneck, signal failure, or gridlock affecting commuter flow',
    subcategories: ['Gridlock at Intersection', 'Signal Sync Failure', 'Slow Moving Vehicle Breakdown', 'Construction Bottleneck']
  },
  {
    id: 'Road Accident',
    label: 'Road Accident',
    icon: 'AlertTriangle',
    color: 'rose',
    badgeClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
    description: 'Vehicle collision, pedestrian incident, or overturn requiring emergency aid',
    subcategories: ['Multi-vehicle Collision', 'Hit and Run', 'Pedestrian Incident', 'Motorcycle Skid/Fall', 'Vehicle Overturn']
  },
  {
    id: 'Rash Driving',
    label: 'Rash Driving',
    icon: 'Gauge',
    color: 'purple',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    description: 'Overspeeding, wrong-way driving, signal jumping, or reckless stunt riding',
    subcategories: ['Wrong Side Driving', 'Red Light Violation', 'Extreme Overspeeding', 'Reckless Lane Cutting', 'Drunk/Suspicious Driving']
  },
  {
    id: 'Illegal Parking',
    label: 'Illegal Parking',
    icon: 'Ban',
    color: 'orange',
    badgeClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    description: 'Blocking emergency lanes, footpath obstruction, or double parking',
    subcategories: ['Blocking Hospital/Ambulance Gate', 'Footpath Obstruction', 'Double Parking on Main Road', 'No-Parking Zone Violation', 'Abandoned Vehicle']
  },
  {
    id: 'Other Civic Issue',
    label: 'Other Civic Issue',
    icon: 'Construction',
    color: 'sky',
    badgeClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    description: 'Deep pothole, broken streetlight, open manhole, waterlogging, or debris',
    subcategories: ['Hazardous Pothole / Road Damage', 'Waterlogging & Flooding', 'Broken Streetlight / Dark Spot', 'Open Manhole / Drain Hazard', 'Fallen Tree / Road Debris', 'Illegal Road Encroachment']
  }
];

export const URGENCY_LEVELS = [
  {
    id: 'Low',
    label: 'Low',
    desc: 'Non-urgent maintenance or minor infraction',
    eta: 'Within 24-48 Hours',
    colorClass: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-400'
  },
  {
    id: 'Medium',
    label: 'Medium',
    desc: 'Traffic disruption, congestion or safety hazard',
    eta: 'Within 1-3 Hours',
    colorClass: 'text-amber-400 border-amber-500/40 bg-amber-500/10 hover:border-amber-400'
  },
  {
    id: 'Critical/Accident',
    label: 'Critical / Accident',
    desc: 'Emergency response, life safety, or major collision',
    eta: 'Immediate (5-15 Mins)',
    colorClass: 'text-rose-400 border-rose-500/50 bg-rose-500/15 hover:border-rose-400 animate-pulse-subtle'
  }
];

export const STATUS_STAGES = [
  { id: 'Reported', label: 'Reported', desc: 'Complaint logged in civic grid', icon: 'FileText' },
  { id: 'Verified', label: 'Verified', desc: 'Control room verified & unit assigned', icon: 'CheckCircle2' },
  { id: 'Action In Progress', label: 'Action In Progress', desc: 'Patrol / field team on-site', icon: 'Truck' },
  { id: 'Resolved', label: 'Resolved', desc: 'Action completed & verified', icon: 'ShieldCheck' }
];

export const DEPARTMENTS_AND_UNITS = [
  'Traffic Police Sector 1 Patrol',
  'Traffic Police Sector 4 Quick Response',
  'Highway Interceptor Unit 9',
  'Rapid Towing Squad Delta',
  'Municipal Road Maintenance Crew #14',
  'Emergency Medical & Paramedic Team 108',
  'Disaster Management Waterlogging Unit',
  'Traffic Signal Tech Support'
];

export const INITIAL_INCIDENTS = [
  {
    id: 'TRF-98214',
    title: 'Major 2-Car Collision near Cyber Metro Underpass',
    category: 'Road Accident',
    subcategory: 'Multi-vehicle Collision',
    description: 'High-speed collision between a sedan and SUV right at the underpass entrance. Two lanes completely blocked, minor fuel spill on the tarmac. Traffic backing up over 1.5 km.',
    urgency: 'Critical/Accident',
    status: 'Action In Progress',
    location: {
      address: 'Cyber City Underpass, Sector 29, Expressway Junction',
      landmark: 'Near Pillar 142, Opposite Metro Gate 3',
      coordinates: { lat: 28.4595, lng: 77.0266 },
      zone: 'North District'
    },
    citizen: {
      name: 'Rohan Sharma',
      phone: '+91 98765 43210',
      isAnonymous: false
    },
    vehicleDetails: {
      plateNumber: 'DL-01-CA-4492 & HR-26-BR-9910',
      vehicleType: 'Car / SUV'
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?auto=format&fit=crop&w=1000&q=80',
        name: 'accident_scene_overview.jpg',
        caption: 'Damaged vehicles blocking two lanes'
      },
      {
        type: 'audio',
        url: 'mock-audio-voice-note',
        name: 'witness_statement.mp3',
        duration: '0:34',
        transcript: 'Heavy crash at the underpass. Both cars have deployed airbags. Emergency response requested urgently to clear the spill and direct traffic.'
      }
    ],
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 mins ago
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    assignedUnit: 'Traffic Police Sector 4 Quick Response',
    timeline: [
      {
        status: 'Reported',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        actor: 'Citizen (Rohan S.)',
        note: 'Initial incident logged via Citizen Web Portal with live GPS coordinates.'
      },
      {
        status: 'Verified',
        timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        actor: 'Traffic Control Room (Officer Verma)',
        note: 'CCTV Camera #84 confirmed collision. Ambulance 108 and Towing Squad dispatched.'
      },
      {
        status: 'Action In Progress',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        actor: 'Patrol Car #04 (SI R. Deshmukh)',
        note: 'On site. Diversion set up through Service Lane 2. Tow truck hooking the disabled sedan.'
      }
    ],
    authorityRemarks: 'Patrol Unit 04 is currently managing traffic diversion. Towing is underway. Expect lanes to reopen in 20 minutes.',
    citizenFeedbackNotes: [
      {
        author: 'Citizen',
        text: 'Ambulance reached quickly. Thank you for the rapid dispatch!',
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'TRF-98215',
    title: 'Commercial Trucks Blocking Main Hospital Emergency Gate',
    category: 'Illegal Parking',
    subcategory: 'Blocking Hospital/Ambulance Gate',
    description: 'Three large freight trucks parked directly opposite the Emergency Ambulance bay entrance. Ambulances having to make dangerous 3-point turns to enter.',
    urgency: 'Critical/Accident',
    status: 'Verified',
    location: {
      address: 'City Care Multi-Speciality Hospital, Ring Road 4',
      landmark: 'Emergency Trauma Ward Entrance Gate 2',
      coordinates: { lat: 28.4721, lng: 77.0398 },
      zone: 'Central District'
    },
    citizen: {
      name: 'Dr. Anita Roy',
      phone: '+91 98112 34567',
      isAnonymous: false
    },
    vehicleDetails: {
      plateNumber: 'UP-14-BT-3098, HR-55-E-7112',
      vehicleType: 'Heavy Commercial Trucks'
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1000&q=80',
        name: 'illegal_truck_parking.jpg',
        caption: 'Trucks obstructing hospital gate entrance'
      }
    ],
    createdAt: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    assignedUnit: 'Rapid Towing Squad Delta',
    timeline: [
      {
        status: 'Reported',
        timestamp: new Date(Date.now() - 80 * 60 * 1000).toISOString(),
        actor: 'Citizen (Dr. Anita R.)',
        note: 'Emergency gate obstruction complaint registered.'
      },
      {
        status: 'Verified',
        timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        actor: 'Control Officer Khan',
        note: 'High priority violation verified. Heavy-duty hydraulic tow truck assigned to clear gate.'
      }
    ],
    authorityRemarks: 'Towing Squad Delta en route with heavy cranes. Challans issued for obstruction of emergency services.',
    citizenFeedbackNotes: []
  },
  {
    id: 'TRF-98216',
    title: 'Extreme Wrong-Side Overspeeding on Elevated Flyover',
    category: 'Rash Driving',
    subcategory: 'Wrong Side Driving',
    description: 'Black luxury SUV repeatedly driving at 90+ km/h on the wrong side to bypass the toll queue. Dangerous near-misses with oncoming scooters.',
    urgency: 'Medium',
    status: 'Reported',
    location: {
      address: 'Skyway Flyover Exit Ramp 3, South Extension',
      landmark: 'Near Toll Plaza Terminal 5',
      coordinates: { lat: 28.4410, lng: 77.0125 },
      zone: 'South Corridor'
    },
    citizen: {
      name: 'Anonymous Citizen',
      phone: '',
      isAnonymous: true
    },
    vehicleDetails: {
      plateNumber: 'DL-08-ZZ-0007',
      vehicleType: 'Black SUV / 4x4'
    },
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=80',
        name: 'dashcam_frame.jpg',
        caption: 'Vehicle observed speeding on opposing lane'
      }
    ],
    createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    assignedUnit: null,
    timeline: [
      {
        status: 'Reported',
        timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
        actor: 'Citizen (Anonymous)',
        note: 'Dashcam clip and vehicle number submitted.'
      }
    ],
    authorityRemarks: 'Queued for ANPR (Automatic Number Plate Recognition) verification and e-Challan generation.',
    citizenFeedbackNotes: []
  },
  {
    id: 'TRF-98217',
    title: 'Massive Gridlock at IT Park Junction Due to Broken Signal',
    category: 'Traffic Jam',
    subcategory: 'Signal Sync Failure',
    description: 'Traffic signals stuck on blinking red for over an hour. 4-way deadlock with vehicles completely stuck in the box. Commuters stuck for over 45 minutes.',
    urgency: 'Medium',
    status: 'Action In Progress',
    location: {
      address: 'Tech Innovation Hub Square, Infotech Boulevard',
      landmark: 'Between Tower A and Metro Station Gate 1',
      coordinates: { lat: 28.4890, lng: 77.0890 },
      zone: 'East Zone'
    },
    citizen: {
      name: 'Vikram Menon',
      phone: '+91 97654 12345',
      isAnonymous: false
    },
    vehicleDetails: null,
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=80',
        name: 'junction_gridlock.jpg',
        caption: 'Heavy traffic buildup at 4-way intersection'
      }
    ],
    createdAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    assignedUnit: 'Traffic Signal Tech Support & Beat Officer 109',
    timeline: [
      {
        status: 'Reported',
        timestamp: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
        actor: 'Citizen (Vikram M.)',
        note: 'Signal failure and gridlock reported.'
      },
      {
        status: 'Verified',
        timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
        actor: 'Traffic Control Room',
        note: 'Signal hardware malfunction logged. Manual traffic management team deployed.'
      },
      {
        status: 'Action In Progress',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        actor: 'Traffic Marshal Team #6',
        note: 'Two traffic wardens manually regulating traffic. Technical team replacing faulty controller board.'
      }
    ],
    authorityRemarks: 'Traffic flow is now moving smoothly under manual control. Signal repair estimated within 30 minutes.',
    citizenFeedbackNotes: []
  },
  {
    id: 'TRF-98218',
    title: 'Deep Hazardous Pothole and Exposed Rebar after Heavy Rain',
    category: 'Other Civic Issue',
    subcategory: 'Hazardous Pothole / Road Damage',
    description: '3-feet wide crater formed on the fast lane of Outer Ring Road. Two two-wheelers already suffered tyre bursts. Iron rebar poking out dangerously.',
    urgency: 'Medium',
    status: 'Resolved',
    location: {
      address: 'Outer Ring Road, Km Marker 18.4, Near Central Mall',
      landmark: '50m before Mall Flyover Ascent',
      coordinates: { lat: 28.4230, lng: 77.0450 },
      zone: 'South District'
    },
    citizen: {
      name: 'Pooja Iyer',
      phone: '+91 99887 66554',
      isAnonymous: false
    },
    vehicleDetails: null,
    media: [
      {
        type: 'image',
        url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=1000&q=80',
        name: 'road_damage_repair.jpg',
        caption: 'Pothole asphalt patch work completed'
      }
    ],
    createdAt: new Date(Date.now() - 280 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    assignedUnit: 'Municipal Road Maintenance Crew #14',
    timeline: [
      {
        status: 'Reported',
        timestamp: new Date(Date.now() - 280 * 60 * 1000).toISOString(),
        actor: 'Citizen (Pooja I.)',
        note: 'Hazardous road pothole reported with photos.'
      },
      {
        status: 'Verified',
        timestamp: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
        actor: 'Public Works Inspector',
        note: 'Immediate cold-mix asphalt patch work prioritized.'
      },
      {
        status: 'Action In Progress',
        timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
        actor: 'Road Crew #14',
        note: 'Asphalt compaction and safety barricading in progress.'
      },
      {
        status: 'Resolved',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        actor: 'Public Works Inspector',
        note: 'Patch leveled, compacted, and rebar trimmed. Road reopened fully.'
      }
    ],
    authorityRemarks: 'Permanent bitumen resurfacing completed and verified by PWD Site Engineer. Road safe for traffic.',
    citizenFeedbackNotes: [
      {
        author: 'Citizen',
        text: 'Very fast turnaround by the municipal team! Great work.',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    id: 'TRF-98219',
    title: 'Broken High-Mast Streetlights Causing Severe Dark Spot',
    category: 'Other Civic Issue',
    subcategory: 'Broken Streetlight / Dark Spot',
    description: 'Four consecutive LED streetlights completely dark along the 60-foot main road bend. High risk for late-night pedestrians and cyclists.',
    urgency: 'Low',
    status: 'Reported',
    location: {
      address: 'Green Avenue Boulevard, Sector 15B',
      landmark: 'Near Community Park North Gate',
      coordinates: { lat: 28.4610, lng: 77.0620 },
      zone: 'West Zone'
    },
    citizen: {
      name: 'Karan Patel',
      phone: '+91 94567 89012',
      isAnonymous: false
    },
    vehicleDetails: null,
    media: [],
    createdAt: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
    assignedUnit: null,
    timeline: [
      {
        status: 'Reported',
        timestamp: new Date(Date.now() - 320 * 60 * 1000).toISOString(),
        actor: 'Citizen (Karan P.)',
        note: 'Dark spot reported on Green Avenue.'
      }
    ],
    authorityRemarks: 'Assigned to Municipal Electrical Works night maintenance roster.',
    citizenFeedbackNotes: []
  }
];

export const MOCK_CITY_ZONES = [
  'All Zones',
  'North District',
  'South Corridor',
  'Central District',
  'East Zone',
  'West Zone'
];
