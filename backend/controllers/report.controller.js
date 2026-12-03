const { createReport, listReports, resolveReport } = require("../services/report.service");
const { asyncHandler } = require("../config/env");

const createReportController = asyncHandler(async (req, res) => {
    const created = await createReport(req.user.id, req.body);
    return res.status(201).json({
        success: true,
        message: "Report submitted for Super Admin review.",
        data: created
    });
});

const listReportsController = asyncHandler(async (req, res) => {
    const { status, page, limit } = req.query;
    const result = await listReports({ status, page, limit });
    return res.status(200).json({
        success: true,
        count: result.reports.length,
        pagination: result.pagination,
        data: result.reports
    });
});

const resolveReportController = asyncHandler(async (req, res) => {
    const updated = await resolveReport(
        req.params.reportId,
        req.body?.status,
        req.user.id
    );
    return res.status(200).json({
        success: true,
        data: updated
    });
});

module.exports = {
    createReportController,
    listReportsController,
    resolveReportController
};
