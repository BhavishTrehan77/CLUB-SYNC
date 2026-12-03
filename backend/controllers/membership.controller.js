const mongoose = require("mongoose");
const { joinClub  , getMyClubs , leaveClub , getAllPendingRequests , approveMembershipRequest , rejectMembershipRequest} = require("../services/membership.service.js");

const joinClubController = async (req, res) => {
    try {
        const { clubId } = req.params;
        const {
            requestedRole,
            applicantName,
            applicantEmail,
            registrationNumber,
            department,
            year,
            phone,
            preferredWing,
            motivation,
            portfolioUrl
        } = req.body || {};
        const userId = req.user.id;

        // Validate club ID
        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid club ID"
            });
        }

        // Only students can request membership
        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can join clubs"
            });
        }

        const membership = await joinClub(clubId, userId, requestedRole, {
            applicantName,
            applicantEmail,
            registrationNumber,
            department,
            year,
            phone,
            preferredWing,
            motivation,
            portfolioUrl
        });

        return res.status(201).json({
            success: true,
            message: "Club membership request submitted for Club Admin approval",
            membership
        });

    } catch (error) {
        if (error.message === "INVALID_APPLICATION_DATA") {
            return res.status(400).json({
                success: false,
                message: "Name, email, and a valid 9-digit college registration number are required"
            });
        }

        if (error.message === "INVALID_REQUESTED_ROLE") {
    return res.status(400).json({
        success: false,
        message: "Invalid requested position"
    });
}

        if (error.message === "CLUB_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Approved club not found"
            });
        }

        if (
            error.message === "ALREADY_REQUESTED" ||
            error.code === 11000
        ) {
            return res.status(409).json({
                success: false,
                message: "You have already requested or joined this club"
            });
        }

        console.error("Join club error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit club membership request"
        });
    }
};

const getMyClubsController = async (req, res) => {
    try {
        const userId = req.user.id;

        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can access their memberships"
            });
        }

        const memberships = await getMyClubs(userId);

        return res.status(200).json({
            success: true,
            count: memberships.length,
            memberships
        });

    } catch (error) {
        console.error("Get my clubs error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your clubs"
        });
    }
};


const leaveClubController = async (req, res) => {
    try {
        const { clubId } = req.params;
        const userId = req.user.id;

        if (!mongoose.Types.ObjectId.isValid(clubId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid club ID"
            });
        }

        if (req.user.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Only students can leave clubs"
            });
        }

        await leaveClub(clubId, userId);

        return res.status(200).json({
            success: true,
            message: "You have successfully left the club"
        });

    } catch (error) {
        if (error.message === "MEMBERSHIP_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "You are not a member of this club"
            });
        }

        console.error("Leave club error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to leave club"
        });
    }
};



const getAllPendingRequestsController = async (req, res) => {
    try {
        if (req.user.role !== "club_admin" &&req.user.role !== "super_admin") {
            return res.status(403).json({
                success: false,
                message: "Only club admins can view membership applications"
            });
        }

        const requests = await getAllPendingRequests();

        return res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Get pending applications error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch membership applications"
        });
    }
};



const approveMembershipController = async (req, res) => {
    try {
        if (req.user.role !== "club_admin" && req.user.role !== "super_admin") {
            return res.status(403).json({
                success: false,
                message: "Only club admins can approve applications"
            });
        }

        const { membershipId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(membershipId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid membership ID"
            });
        }

        const membership = await approveMembershipRequest(
            membershipId,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Membership application approved successfully",
            membership
        });

    } catch (error) {
        if (error.message === "REQUEST_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Pending membership application not found"
            });
        }

        if (error.message === "REQUEST_ALREADY_PROCESSED") {
            return res.status(409).json({
                success: false,
                message: "This application has already been processed"
            });
        }

        // MongoDB duplicate key error: another active president exists
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This club already has an active president"
            });
        }

        console.error("Approve membership error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to approve membership application"
        });
    }
};



const rejectMembershipController = async (req, res) => {
    try {
        if (req.user.role !== "club_admin" && req.user.role !== "super_admin") {
            return res.status(403).json({
                success: false,
                message: "Only club admins can reject applications"
            });
        }

        const { membershipId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(membershipId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid membership ID"
            });
        }

        const membership = await rejectMembershipRequest(
            membershipId,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Membership application rejected successfully",
            membership
        });

    } catch (error) {
        if (error.message === "REQUEST_NOT_FOUND_OR_PROCESSED") {
            return res.status(404).json({
                success: false,
                message: "Pending membership application not found or already processed"
            });
        }

        console.error("Reject membership error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject membership application"
        });
    }
};




module.exports = { joinClubController  , getMyClubsController , leaveClubController , getAllPendingRequestsController , approveMembershipController , rejectMembershipController};