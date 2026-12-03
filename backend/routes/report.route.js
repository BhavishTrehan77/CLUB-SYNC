const express = require("express");
const {
    createReportController,
    listReportsController,
    resolveReportController
} = require("../controllers/report.controller");
const { AuthMiddleware } = require("../middleware/auth.middleware");
const { Rbac } = require("../middleware/rbac");

const router = express.Router();

router.use(AuthMiddleware);

router.post("/", createReportController);
router.get("/", Rbac("super_admin"), listReportsController);
router.patch("/:reportId", Rbac("super_admin"), resolveReportController);

module.exports = router;
