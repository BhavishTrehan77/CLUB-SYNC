
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { faker } = require("@faker-js/faker");

const User = require("../models/user.model");
const Club = require("../models/club.model");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const Event = require("../models/event.model");
const Membership = require("../models/membership.model");
const Registration = require("../models/registration.model");
const Bookmark = require("../models/bookmark.model");

dotenv.config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected");

        // Clear existing seed data.
        // WARNING: This deletes ALL documents in these collections.
        await Promise.all([
            Bookmark.deleteMany({}),
            Registration.deleteMany({}),
            Membership.deleteMany({}),
            Event.deleteMany({}),
            ClubAdminAssignment.deleteMany({}),
            Club.deleteMany({}),
            User.deleteMany({})
        ]);

        console.log("Old data cleared");

        // =====================================
        // 1. CREATE USERS
        // =====================================

        const users = [];

        for (let i = 0; i < 30; i++) {
            let role = "student";

            if (i === 0) role = "super_admin";
            else if (i <= 6) role = "club_admin";

            users.push({
                name: faker.person.fullName(),
                email: `demo${i + 1}@example.com`,
                password: "Hackathon@123",
                role,
                isVerified: true
            });
        }

        // Use save/create so the password hashing hook runs.
        const createdUsers = await User.create(users);

        console.log(`Created ${createdUsers.length} users`);

        const students = createdUsers.filter(
            user => user.role === "student"
        );

        const admins = createdUsers.filter(
            user => user.role === "club_admin"
        );

        const randomItem = array =>
            array[Math.floor(Math.random() * array.length)];

        // =====================================
        // 2. CREATE CLUBS
        // =====================================

        const clubData = [
            {
                name: "Prabhandhan",
                specialty: "Student Council",
                category: "Academic",
                tagline: "Student leadership, campus representation & university governance.",
                description: "The apex student council of SGT University. Prabhandhan coordinates inter-club initiatives, student welfare dialogues, Synergy cultural fest operations, and fresher onboarding across all faculties.",
                tags: ["Student Council", "Leadership", "Governance"],
                logo: "PR",
                coverImage: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1000&q=80",
                socialLinks: {
                    instagram: "https://instagram.com/prabhandhan.sgt",
                    linkedin: "https://linkedin.com/company/sgt-university",
                    website: "https://sgtuniversity.ac.in"
                },
                whatsappLink: "https://chat.whatsapp.com/PrabhandhanSGT",
                meetingSpot: "Main Academic Block — Council Room",
                meetingTime: "Mon & Thu · 4:00 PM",
                foundedYear: 2016,
                followersCount: 740
            },
            {
                name: "Mannthan",
                specialty: "MUN & Debate",
                category: "Literary",
                tagline: "Parliamentary debate, Model UN & diplomatic discourse.",
                description: "SGT University's premier debating and Model United Nations society. Weekly parliamentary sparring, policy roundtables, and hosting the flagship SGT MUN conference.",
                tags: ["MUN", "Debate", "Public Speaking"],
                logo: "MN",
                coverImage: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/mannthan.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/MannthanSGT",
                meetingSpot: "Block A — Seminar Hall 1",
                meetingTime: "Wed · 4:15 PM",
                foundedYear: 2018,
                followersCount: 512
            },
            {
                name: "Dastaan",
                specialty: "Poetry & Storytelling",
                category: "Literary",
                tagline: "Spoken word, shayari, open mics & campus tales.",
                description: "Where words take the spotlight. Dastaan brings together poets, storytellers, and spoken-word performers for sunset mehfils, slam poetry nights, and creative writing circles.",
                tags: ["Poetry", "Storytelling", "Open Mic"],
                logo: "DS",
                coverImage: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/dastaan.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/DastaanSGT",
                meetingSpot: "Central Library — Reading Lounge",
                meetingTime: "Thu · 4:30 PM",
                foundedYear: 2020,
                followersCount: 428
            },
            {
                name: "Antarang",
                specialty: "Theatre",
                category: "Cultural",
                tagline: "Stage plays, nukkad natak & improvisational drama.",
                description: "The dramatic soul of SGT University. Antarang produces original Hindi and English stage productions, powerful street plays across campus, and weekend acting labs.",
                tags: ["Theatre", "Drama", "Acting"],
                logo: "AN",
                coverImage: "https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/antarang.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/AntarangSGT",
                meetingSpot: "Auditorium — Stage Wing B",
                meetingTime: "Tue & Fri · 4:30 PM",
                foundedYear: 2017,
                followersCount: 590
            },
            {
                name: "Chitradhar",
                specialty: "Art & Expression",
                category: "Arts & Photography",
                tagline: "Visual storytelling, sketching & expressive studio jams.",
                description: "Chitradhar celebrates freeform visual expression — from charcoal life drawing and campus mural sketches to mixed-media exhibition curation.",
                tags: ["Art", "Expression", "Sketching"],
                logo: "CH",
                coverImage: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/chitradhar.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/ChitradharSGT",
                meetingSpot: "Design Block — Studio 202",
                meetingTime: "Wed · 3:45 PM",
                foundedYear: 2019,
                followersCount: 465
            },
            {
                name: "Alankar",
                specialty: "Art & Craft",
                category: "Arts & Photography",
                tagline: "Fest decor, origami, handcraft & creative installations.",
                description: "Transforming SGT campus spaces for fests and cultural celebrations. Alankar specializes in handmade installations, paper craft, calligraphy, and stage scenography.",
                tags: ["Art", "Craft", "Installations"],
                logo: "AL",
                coverImage: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/alankar.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/AlankarSGT",
                meetingSpot: "Student Activity Center — Craft Room",
                meetingTime: "Thu · 4:00 PM",
                foundedYear: 2020,
                followersCount: 380
            },
            {
                name: "Nritya Aangan",
                specialty: "Classical & Traditional Dance",
                category: "Cultural",
                tagline: "Kathak, Bharatanatyam & Indian classical grace.",
                description: "Preserving and performing Indian classical and traditional dance forms at SGT University. Regular ghungroo practice sessions, classical fusion showcases, and festival performances.",
                tags: ["Classical Dance", "Traditional", "Culture"],
                logo: "NA",
                coverImage: "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/nrityaaangan.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/NrityaAanganSGT",
                meetingSpot: "Cultural Studio — Block A",
                meetingTime: "Mon & Wed · 5:00 PM",
                foundedYear: 2018,
                followersCount: 445
            },
            {
                name: "The Majesty",
                specialty: "Western Dance",
                category: "Cultural",
                tagline: "Hip-hop, popping, contemporary & street cyphers.",
                description: "SGT University's high-energy western dance crew. High-impact choreography, freestyle battles on Central Lawn, and inter-college competition teams.",
                tags: ["Western Dance", "Hip-Hop", "Freestyle"],
                logo: "TM",
                coverImage: "https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/themajesty.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/TheMajestySGT",
                meetingSpot: "Central Lawn Amphitheatre",
                meetingTime: "Daily · 5:15 PM",
                foundedYear: 2018,
                followersCount: 620
            },
            {
                name: "Rotaract Club",
                specialty: "Social Service",
                category: "Social Impact",
                tagline: "Service above self across Gurugram & Budhera.",
                description: "Youth wing of Rotary International at SGT University. Leading blood donation camps, rural health outreach, literacy drives, and community sustainability initiatives.",
                tags: ["Social Service", "Rotaract", "Volunteering"],
                logo: "RC",
                coverImage: "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/rotaract.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/RotaractSGT",
                meetingSpot: "Student Activity Center — Room 102",
                meetingTime: "Sat · 10:30 AM",
                foundedYear: 2017,
                followersCount: 495
            },
            {
                name: "Swarsidhhi",
                specialty: "Music & Singing",
                category: "Cultural",
                tagline: "Classical vocals, indie acoustic & live campus concerts.",
                description: "SGT University's vocal and singing society. From Hindustani classical riyaaz to unplugged lawn evenings and inter-college singing competitions.",
                tags: ["Music", "Singing", "Vocals"],
                logo: "SW",
                coverImage: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/swarsidhhi.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/SwarsidhhiSGT",
                meetingSpot: "Auditorium — Music Room A",
                meetingTime: "Mon & Thu · 5:00 PM",
                foundedYear: 2018,
                followersCount: 575
            },
            {
                name: "Pehchaan",
                specialty: "Social Awareness",
                category: "Social Impact",
                tagline: "Youth advocacy, civic awareness & campus outreach.",
                description: "Dedicated to social awareness campaigns, gender equity dialogues, environmental stewardship, and empowering local youth around SGT University.",
                tags: ["Social Awareness", "Advocacy", "Outreach"],
                logo: "PH",
                coverImage: "https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/pehchaan.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/PehchaanSGT",
                meetingSpot: "Block C — Seminar Room 104",
                meetingTime: "Fri · 3:30 PM",
                foundedYear: 2020,
                followersCount: 360
            },
            {
                name: "Happy Club",
                specialty: "Well-being",
                category: "Social Impact",
                tagline: "Mindfulness, peer support & joyful campus living.",
                description: "Fostering student mental wellness, stress-free exam lounges, gratitude circles, and morning mindfulness walks across SGT's green campus.",
                tags: ["Well-being", "Mindfulness", "Wellness"],
                logo: "HC",
                coverImage: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/happyclub.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/HappyClubSGT",
                meetingSpot: "Botanical Lawn Pavilion",
                meetingTime: "Wed · 4:30 PM",
                foundedYear: 2021,
                followersCount: 410
            },
            {
                name: "Anubhooti",
                specialty: "Cultural Diversity",
                category: "Cultural",
                tagline: "Celebrating regional traditions, heritage & unity.",
                description: "Bringing together students from across India and international cohorts through regional food festivals, traditional attire days, and cultural showcases.",
                tags: ["Cultural Diversity", "Heritage", "Festivals"],
                logo: "AB",
                coverImage: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/anubhooti.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/AnubhootiSGT",
                meetingSpot: "Main Auditorium Foyer",
                meetingTime: "Thu · 4:00 PM",
                foundedYear: 2019,
                followersCount: 440
            },
            {
                name: "Virsa",
                specialty: "Bhangra & Giddha",
                category: "Cultural",
                tagline: "High-energy dhol beats, Bhangra & traditional Giddha.",
                description: "Representing SGT University's vibrant folk spirit across North India's biggest youth fests with authentic Bhangra and Giddha troupes.",
                tags: ["Bhangra", "Giddha", "Folk Dance"],
                logo: "VR",
                coverImage: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/virsa.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/VirsaSGT",
                meetingSpot: "Central Lawn — Open Stage",
                meetingTime: "Tue & Fri · 5:00 PM",
                foundedYear: 2017,
                followersCount: 530
            },
            {
                name: "Film Talkies",
                specialty: "Filmmaking",
                category: "Arts & Photography",
                tagline: "Short films, cinematography, direction & campus cinema.",
                description: "SGT's student film collective. Scriptwriting labs, campus short-film shoots, DaVinci color grading workshops, and the annual SGT Short Film Festival.",
                tags: ["Filmmaking", "Cinema", "Video Editing"],
                logo: "FT",
                coverImage: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/filmtalkies.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/FilmTalkiesSGT",
                meetingSpot: "Media Block — Screening Room",
                meetingTime: "Fri · 4:00 PM",
                foundedYear: 2021,
                followersCount: 405
            },
            {
                name: "Artsy",
                specialty: "Painting",
                category: "Arts & Photography",
                tagline: "Watercolors, acrylics, oil canvases & plein-air sessions.",
                description: "A serene space for painters and illustrators at SGT University. Weekly outdoor canvas sessions near the botanical garden and fine-art gallery pop-ups.",
                tags: ["Painting", "Fine Arts", "Canvas"],
                logo: "AR",
                coverImage: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/artsy.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/ArtsySGT",
                meetingSpot: "Design Studio 304, Block D",
                meetingTime: "Tue · 4:00 PM",
                foundedYear: 2020,
                followersCount: 392
            },
            {
                name: "Linguasphere",
                specialty: "Literary",
                category: "Literary",
                tagline: "Campus zines, journalism, quizzes & book circles.",
                description: "SGT University's literary and editorial hub. Publishing the campus magazine, hosting trivia nights, book swaps, and creative journalism bootcamps.",
                tags: ["Literary", "Writing", "Quizzing"],
                logo: "LS",
                coverImage: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/linguasphere.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/LinguasphereSGT",
                meetingSpot: "Central Library — Quiet Wing",
                meetingTime: "Wed · 4:00 PM",
                foundedYear: 2019,
                followersCount: 348
            },
            {
                name: "Musicity",
                specialty: "Instrumental Music",
                category: "Cultural",
                tagline: "Guitars, drums, keys, tabla & live campus bands.",
                description: "For instrumentalists, jam bands, and audio producers at SGT. Shared jam rooms, Battle of Bands prep, and rhythm workshops for beginners and pros alike.",
                tags: ["Instrumental", "Band", "Guitar"],
                logo: "MC",
                coverImage: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/musicity.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/MusicitySGT",
                meetingSpot: "Auditorium — Jam Room B",
                meetingTime: "Tue & Thu · 5:00 PM",
                foundedYear: 2020,
                followersCount: 482
            },
            {
                name: "Shutterbugs",
                specialty: "Photography",
                category: "Arts & Photography",
                tagline: "Campus photowalks, portrait lighting & 35mm visual stories.",
                description: "The official photography club of SGT University. Golden-hour campus walks, DSLR & mobile photography clinics, Lightroom editing labs, and official coverage of university events.",
                tags: ["Photography", "Visuals", "Photowalk"],
                logo: "SB",
                coverImage: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/shutterbugs.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/ShutterbugsSGT",
                meetingSpot: "Media Block — Terrace Studio",
                meetingTime: "Fri · 4:15 PM",
                foundedYear: 2018,
                followersCount: 545
            },
            {
                name: "Kala Kutir",
                specialty: "Art & Craft",
                category: "Arts & Photography",
                tagline: "Pottery, handloom craft, clay & sustainable art studio.",
                description: "Celebrating traditional Indian handicrafts, clay modelling, eco-friendly DIY workshops, and handcrafted campus memorabilia.",
                tags: ["Art & Craft", "Pottery", "Handcraft"],
                logo: "KK",
                coverImage: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
                socialLinks: { instagram: "https://instagram.com/kalakutir.sgt", linkedin: "", website: "" },
                whatsappLink: "https://chat.whatsapp.com/KalaKutirSGT",
                meetingSpot: "Design Block — Craft Courtyard",
                meetingTime: "Sat · 11:00 AM",
                foundedYear: 2021,
                followersCount: 374
            }
        ];

        const superAdmin = createdUsers.find((user) => user.role === "super_admin");
        const approvedAt = new Date();

        const createdClubs = await Club.create(
            clubData.map((club, index) => ({
                ...club,
                slug: club.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
                createdBy: admins[index % admins.length]._id,
                approvedBy: superAdmin ? superAdmin._id : admins[0]._id,
                approvedAt,
                status: "approved",
                isRecruiting: true
            }))
        );

        console.log(`Created ${createdClubs.length} clubs`);

        await ClubAdminAssignment.create(
            createdClubs.map((club) => ({
                userId: club.createdBy,
                clubId: club._id,
                assignedBy: superAdmin ? superAdmin._id : club.createdBy,
                assignedAt: approvedAt,
                status: "active"
            }))
        );

        // =====================================
        // 3. CREATE EVENTS
        // =====================================

        const eventTemplates = [
            {
                title: "24-Hour Hackathon",
                category: "Hackathon",
                description: "Build innovative solutions, collaborate with developers and compete for exciting prizes."
            },
            {
                title: "AI and Machine Learning Workshop",
                category: "Workshop",
                description: "Explore artificial intelligence, machine learning and practical real-world applications."
            },
            {
                title: "Web Development Bootcamp",
                category: "Workshop",
                description: "Learn modern frontend and backend development through practical projects."
            },
            {
                title: "Startup Pitch Competition",
                category: "Competition",
                description: "Present your startup ideas to industry experts and receive valuable feedback."
            },
            {
                title: "Annual Cultural Fest",
                category: "Fest",
                description: "Celebrate creativity, culture, music, dance and student talent."
            },
            {
                title: "Photography Competition",
                category: "Competition",
                description: "Showcase your photography skills and capture stories through your lens."
            },
            {
                title: "Inter-College Cricket Tournament",
                category: "Sports",
                description: "Compete with talented teams in an exciting inter-college cricket tournament."
            },
            {
                title: "Cybersecurity CTF",
                category: "Competition",
                description: "Test your cybersecurity skills with challenges in cryptography, web security and forensics."
            },
            {
                title: "UI/UX Design Workshop",
                category: "Workshop",
                description: "Learn user research, wireframing, prototyping and modern interface design."
            },
            {
                title: "Entrepreneurship Summit",
                category: "Seminar",
                description: "Interact with founders and industry leaders about building successful startups."
            },
            {
                title: "Open Mic Night",
                category: "Audition",
                description: "A platform for singers, poets, performers and storytellers."
            },
            {
                title: "Tech Networking Meetup",
                category: "Networking",
                description: "Connect with developers, technology enthusiasts and industry professionals."
            }
        ];

        const createdEvents = [];

        for (let i = 0; i < 40; i++) {
            const template = eventTemplates[i % eventTemplates.length];

            const startDate = faker.date.between({
                from: new Date("2026-09-01T00:00:00"),
                to: new Date("2027-04-30T00:00:00")
            });

            const endDate = new Date(
                startDate.getTime() + 3 * 60 * 60 * 1000
            );

            const registrationDeadline = new Date(
                startDate.getTime() - 24 * 60 * 60 * 1000
            );

            const isPast = startDate < new Date();

            const status = isPast
                ? "completed"
                : i % 10 === 0
                    ? "draft"
                    : "published";

            const club = createdClubs[i % createdClubs.length];

            const event = await Event.create({
                clubId: club._id,
                createdBy: club.createdBy,
                title: `${template.title} ${i + 1}`,
                slug: `${template.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${i + 1}`,
                description: template.description,
                category: template.category,
                poster: `https://picsum.photos/seed/event${i}/1200/800`,
                venue: randomItem([
                    "Main Auditorium",
                    "Seminar Hall 1",
                    "Seminar Hall 2",
                    "Innovation Lab",
                    "Sports Ground",
                    "Computer Lab 1",
                    "University Campus",
                    "Conference Room"
                ]),
                startDate,
                endDate,
                registrationDeadline,
                registrationRequired: i % 5 !== 0,
                capacity: faker.number.int({ min: 50, max: 300 }),
                status
            });

            createdEvents.push(event);
        }

        console.log(`Created ${createdEvents.length} events`);

        // =====================================
        // 4. CREATE MEMBERSHIPS
        // =====================================

        const membershipPairs = new Set();
        const memberships = [];

        while (memberships.length < 60) {
            const user = randomItem(students);
            const club = randomItem(createdClubs);

            const key = `${user._id}-${club._id}`;

            if (membershipPairs.has(key)) continue;

            membershipPairs.add(key);

            memberships.push({
                userId: user._id,
                clubId: club._id,
                role: "member",
                status: randomItem(["active", "active", "active", "pending"]),
                joinedAt: faker.date.recent({ days: 180 })
            });
        }

        await Membership.create(memberships);

        console.log(`Created ${memberships.length} memberships`);

        // =====================================
        // 5. CREATE REGISTRATIONS
        // =====================================

        const registrationPairs = new Set();
        const registrations = [];

        while (registrations.length < 100) {
            const user = randomItem(students);
            const event = randomItem(createdEvents);

            const key = `${user._id}-${event._id}`;

            if (registrationPairs.has(key)) continue;

            registrationPairs.add(key);

            const status = event.status === "completed"
                ? randomItem(["attended", "attended", "cancelled"])
                : randomItem(["registered", "registered", "waitlisted", "cancelled"]);

            registrations.push({
                userId: user._id,
                eventId: event._id,
                status,
                registeredAt: faker.date.recent({ days: 90 }),
                checkedInAt: status === "attended"
                    ? event.startDate
                    : null
            });
        }

        await Registration.create(registrations);

        console.log(`Created ${registrations.length} registrations`);

        // =====================================
        // 6. CREATE BOOKMARKS
        // =====================================

        const bookmarkPairs = new Set();
        const bookmarks = [];

        while (bookmarks.length < 30) {
            const user = randomItem(students);
            const event = randomItem(createdEvents);

            const key = `${user._id}-${event._id}`;

            if (bookmarkPairs.has(key)) continue;

            bookmarkPairs.add(key);

            bookmarks.push({
                userId: user._id,
                targetType: "event",
                targetId: event._id
            });
        }

        await Bookmark.create(bookmarks);

        console.log(`Created ${bookmarks.length} bookmarks`);

        // =====================================
        // SUMMARY
        // =====================================

        console.log("\n========== SEEDING COMPLETE ==========");
        console.log("Users:", await User.countDocuments());
        console.log("Clubs:", await Club.countDocuments());
        console.log("Events:", await Event.countDocuments());
        console.log("Memberships:", await Membership.countDocuments());
        console.log("Registrations:", await Registration.countDocuments());
        console.log("Bookmarks:", await Bookmark.countDocuments());
        console.log("======================================");

    } catch (error) {
        console.error("Seeding failed:", error);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

seedDatabase();
