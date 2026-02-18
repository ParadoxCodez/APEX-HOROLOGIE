const watches = [
    {
        id: 1,
        name: "Apex Chronograph I",
        reference: "REF. APX-2024-001",
        tagline: "Mastery in every millisecond",
        price: "Price Upon Request",
        image: "/watches/1a.png",
        images: [
            { src: "/watches/1a.png", label: "Front View" },
            { src: "/watches/1b.png", label: "Profile" },
            { src: "/watches/1c.png", label: "Movement" }
        ],
        description: "The Apex Chronograph I represents the pinnacle of Swiss horology. Born from 145 years of watchmaking heritage, each component is hand-finished to exacting standards that define the APEX legacy.",
        specs: [
            { label: "Movement", value: "Swiss Automatic" },
            { label: "Power Reserve", value: "72 Hours" },
            { label: "Case Diameter", value: "42mm" },
            { label: "Case Material", value: "Stainless Steel" },
            { label: "Crystal", value: "Sapphire" },
            { label: "Water Resistance", value: "100 Metres" },
            { label: "Jewels", value: "31 Rubies" },
            { label: "Frequency", value: "28,800 vph" }
        ]
    },
    {
        id: 2,
        name: "Apex GMT II",
        reference: "REF. APX-2024-002",
        tagline: "The world in a single glance",
        price: "Price Upon Request",
        image: "/watches/2a.png",
        images: [
            { src: "/watches/2a.png", label: "Front View" },
            { src: "/watches/2b.png", label: "Profile" },
            { src: "/watches/2c.png", label: "Movement" }
        ],
        description: "Engineered for the global connoisseur, the Apex GMT II tracks two time zones simultaneously with absolute precision. A testament to the art of complication.",
        specs: [
            { label: "Movement", value: "Swiss Automatic GMT" },
            { label: "Power Reserve", value: "68 Hours" },
            { label: "Case Diameter", value: "40mm" },
            { label: "Case Material", value: "18k Rose Gold" },
            { label: "Crystal", value: "Sapphire Anti-Reflective" },
            { label: "Water Resistance", value: "50 Metres" },
            { label: "Jewels", value: "27 Rubies" },
            { label: "Frequency", value: "21,600 vph" }
        ]
    },
    {
        id: 3,
        name: "Apex Tourbillon III",
        reference: "REF. APX-2024-003",
        tagline: "Defying gravity, defining time",
        price: "Price Upon Request",
        image: "/watches/3a.png",
        images: [
            { src: "/watches/3a.png", label: "Front View" },
            { src: "/watches/3b.png", label: "Profile" },
            { src: "/watches/3c.png", label: "Movement" }
        ],
        description: "The Apex Tourbillon III houses our most complex movement. The flying tourbillon rotates once per minute, conquering gravity to deliver unrivalled accuracy.",
        specs: [
            { label: "Movement", value: "Manual Tourbillon" },
            { label: "Power Reserve", value: "96 Hours" },
            { label: "Case Diameter", value: "44mm" },
            { label: "Case Material", value: "Platinum 950" },
            { label: "Crystal", value: "Double-Domed Sapphire" },
            { label: "Water Resistance", value: "30 Metres" },
            { label: "Jewels", value: "38 Rubies" },
            { label: "Frequency", value: "18,000 vph" }
        ]
    },
    {
        id: 4,
        name: "Apex Perpetual IV",
        reference: "REF. APX-2024-004",
        tagline: "Every date, every century",
        price: "Price Upon Request",
        image: "/watches/4a.png",
        images: [
            { src: "/watches/4a.png", label: "Front View" },
            { src: "/watches/4b.png", label: "Profile" },
            { src: "/watches/4c.png", label: "Movement" }
        ],
        description: "The perpetual calendar is watchmaking's greatest intellectual achievement. The Apex Perpetual IV requires no manual date correction until the year 2100.",
        specs: [
            { label: "Movement", value: "Perpetual Calendar Auto" },
            { label: "Power Reserve", value: "72 Hours" },
            { label: "Case Diameter", value: "41mm" },
            { label: "Case Material", value: "18k White Gold" },
            { label: "Crystal", value: "Flat Sapphire" },
            { label: "Water Resistance", value: "30 Metres" },
            { label: "Jewels", value: "33 Rubies" },
            { label: "Frequency", value: "28,800 vph" }
        ]
    },
    {
        id: 5,
        name: "Apex Diver V",
        reference: "REF. APX-2024-005",
        tagline: "Precision below the surface",
        price: "Price Upon Request",
        image: "/watches/5a.png",
        images: [
            { src: "/watches/5a.png", label: "Front View" },
            { src: "/watches/5b.png", label: "Profile" },
            { src: "/watches/5c.png", label: "Movement" }
        ],
        description: "Built to conquer the deep, the Apex Diver V combines professional diving capability with the refined aesthetics expected of the maison. Rated to 300 metres.",
        specs: [
            { label: "Movement", value: "Swiss Automatic" },
            { label: "Power Reserve", value: "60 Hours" },
            { label: "Case Diameter", value: "43mm" },
            { label: "Case Material", value: "Grade 5 Titanium" },
            { label: "Crystal", value: "Sapphire AR Coated" },
            { label: "Water Resistance", value: "300 Metres" },
            { label: "Jewels", value: "25 Rubies" },
            { label: "Frequency", value: "28,800 vph" }
        ]
    },
    {
        id: 6,
        name: "Apex Classique VI",
        reference: "REF. APX-2024-006",
        tagline: "Timeless. Effortless. Eternal.",
        price: "Price Upon Request",
        image: "/watches/6a.png",
        images: [
            { src: "/watches/6a.png", label: "Front View" },
            { src: "/watches/6b.png", label: "Profile" },
            { src: "/watches/6c.png", label: "Movement" }
        ],
        description: "The Classique VI is purity distilled. No complications, no excess. Just the perfect expression of time on the wrist of those who need nothing more.",
        specs: [
            { label: "Movement", value: "Swiss Automatic" },
            { label: "Power Reserve", value: "64 Hours" },
            { label: "Case Diameter", value: "38mm" },
            { label: "Case Material", value: "Stainless Steel" },
            { label: "Crystal", value: "Flat Sapphire" },
            { label: "Water Resistance", value: "50 Metres" },
            { label: "Jewels", value: "21 Rubies" },
            { label: "Frequency", value: "28,800 vph" }
        ]
    }
];

export default watches;
