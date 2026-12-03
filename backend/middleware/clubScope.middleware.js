const mongoose = require("mongoose");
const ClubAdminAssignment = require("../models/clubAdminAssignment.model");
const AppError = require("../utils/AppError");

/**
 * Enforces that a request targeting a club is authorized for that club:
 * - super_admin is allowed for all clubs
 * - club_admin is allowed only if an active ClubAdminAssignment exists
 *
 * @param {(req: import("express").Request) => string | Promise<string>} resolveClubId
 */
const requireClubAccess = (resolveClubId) => {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return next(new AppError("Authentication required.", 401));
            }

            const clubId = await resolveClubId(req);
            if (!clubId || !mongoose.Types.ObjectId.isValid(String(clubId))) {
                return next(new AppError("Invalid or missing club ID.", 400));
            }

            req.targetClubId = String(clubId);

            if (req.user.role === "super_admin") {
                return next();
            }

            if (req.user.role !== "club_admin") {
                return next(new AppError("You are not authorized to manage this club.", 403));
            }

            const hasAssignment = await ClubAdminAssignment.exists({
                userId: req.user.id,
                clubId: req.targetClubId,
                status: "active"
            });

            if (!hasAssignment) {
                return next(
                    new AppError("You are not assigned as an administrator for this club.", 403)
                );
            }

            return next();
        } catch (err) {
            return next(err);
        }
    };
};

module.exports = { requireClubAccess };
