
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const { faker } = require("@faker-js/faker");

const User = require("../models/user.model");
const Club = require("../models/club.model");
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
                name: "CodeX",
                category: "Technology",
                description: "A community of developers passionate about coding, software development and emerging technologies."
            },
            {
                name: "E-Cell",
                category: "Entrepreneurship",
                description: "Promoting entrepreneurship, innovation, startups and business leadership among students."
            },
            {
                name: "Dance Society",
                category: "Cultural",
                description: "A platform for passionate dancers to showcase their talent and explore different dance forms."
            },
            {
                name: "Photography Club",
                category: "Arts & Photography",
                description: "Capturing moments, learning photography and exploring creative visual storytelling."
            },
            {
                name: "Sports Committee",
                category: "Sports",
                description: "Organizing sports tournaments, fitness activities and inter-college competitions."
            },
            {
                name: "Literary Society",
                category: "Literary",
                description: "Encouraging creative writing, poetry, debates and public speaking."
            },
            {
                name: "Robotics Club",
                category: "Academic",
                description: "Exploring robotics, automation, electronics and hands-on engineering projects."
            },
            {
                name: "NSS",
                category: "Social Impact",
                description: "Working towards community development through volunteering and social initiatives."
            },
            {
                name: "Music Society",
                category: "Cultural",
                description: "Bringing together singers, instrumentalists and music enthusiasts."
            },
            {
                name: "Cybersecurity Club",
                category: "Technology",
                description: "Learning ethical hacking, network security, cryptography and cyber defence."
            },
            {
                name: "Startup Circle",
                category: "Entrepreneurship",
                description: "Connecting aspiring founders and helping students turn ideas into startups."
            },
            {
                name: "GDG Campus",
                category: "Technology",
                description: "Learning Google technologies through workshops, collaborative projects and developer events."
            }
        ];

        const createdClubs = await Club.create(
            clubData.map((club, index) => ({
                ...club,
                slug: club.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                logo: `https://placehold.co/400x400?text=${encodeURIComponent(club.name)}`,
                coverImage: `https://picsum.photos/seed/club${index}/1200/500`,
                socialLinks: {
                    instagram: "https://instagram.com",
                    linkedin: "https://linkedin.com",
                    website: "https://example.com"
                },
                whatsappLink: "https://chat.whatsapp.com/",
                createdBy: admins[index % admins.length]._id,
                status: index < 9 ? "approved" : index === 9 ? "pending" : "rejected",
                isRecruiting: index % 4 !== 0
            }))
        );

        console.log(`Created ${createdClubs.length} clubs`);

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

            const club = createdClubs[i % 9];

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
