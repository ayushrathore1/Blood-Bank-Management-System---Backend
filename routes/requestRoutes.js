const express = require("express");
const router = express.Router();
const {
  createRequest,
  getAllRequests,
  getRequestById,
  getRequestsBySeeker,
  updateRequestStatus,
  respondToRequest,
  deleteRequest,
} = require("../controllers/requestController");
const {
  authMiddleware,
  checkUserType,
} = require("../middleware/authMiddleware");
const { validateBloodRequest } = require("../middleware/validation");

router.post(
  "/",
  authMiddleware,
  checkUserType("seeker"),
  validateBloodRequest,
  createRequest
);
router.get("/", getAllRequests);
router.get(
  "/my-requests",
  authMiddleware,
  checkUserType("seeker"),
  getRequestsBySeeker
);
router.get("/:id", getRequestById);
router.put("/:id/status", authMiddleware, updateRequestStatus);
router.post(
  "/:id/respond",
  authMiddleware,
  checkUserType("donor", "hospital"),
  respondToRequest
);
router.delete("/:id", authMiddleware, checkUserType("seeker"), deleteRequest);

module.exports = router;
