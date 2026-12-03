require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/user.model");
const { configureDnsForAtlas } = require("../config/env");

async function provisionSuperAdmin() {
    const mongoUri = process.env.MONGO_URI;
    const email = (process.env.SUPER_ADMIN_EMAIL || "").trim().toLowerCase();
    const name = (process.env.SUPER_ADMIN_NAME || "Platform Super Admin").trim();
    const password = process.env.SUPER_ADMIN_PASSWORD || "";
    const regNo = (process.env.SUPER_ADMIN_REG_NO || "").trim();
    const promoteExisting = process.argv.includes("--promote-existing");

    if (!mongoUri) {
        throw new Error("MONGO_URI environment variable is required.");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Valid SUPER_ADMIN_EMAIL environment variable is required.");
    }
    if (!promoteExisting && password.length < 8) {
        throw new Error(
            "SUPER_ADMIN_PASSWORD must be at least 8 characters when creating a new super_admin."
        );
    }
    if (regNo && !/^\d{9}$/.test(regNo)) {
        throw new Error("SUPER_ADMIN_REG_NO must be exactly 9 digits if provided.");
    }

    configureDnsForAtlas(mongoUri);
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });

    try {
        const existing = await User.findOne({ email });

        if (!existing) {
            const payload = {
                name,
                email,
                password,
                role: "super_admin",
                isVerified: true,
                isActive: true
            };
            if (regNo) {
                payload.registrationNumber = regNo;
            }
            const created = await User.create(payload);
            console.log(`Created super_admin account: ${created.email} (${created._id})`);
            return;
        }

        if (existing.role === "super_admin") {
            console.log(`Account ${existing.email} is already a super_admin. No changes made.`);
            return;
        }

        if (!promoteExisting) {
            throw new Error(
                `User ${existing.email} already exists with role '${existing.role}'. Re-run with --promote-existing to promote.`
            );
        }

        existing.role = "super_admin";
        existing.isVerified = true;
        existing.isActive = true;
        existing.tokenVersion = (existing.tokenVersion ?? 0) + 1;
        await existing.save();

        console.log(`Promoted existing user ${existing.email} to super_admin.`);
    } finally {
        await mongoose.disconnect();
    }
}

provisionSuperAdmin().catch((err) => {
    console.error("Super-admin provisioning failed:", err.message);
    process.exit(1);
});
