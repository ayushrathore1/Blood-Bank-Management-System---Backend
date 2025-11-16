const express = require("express");
const router = express.Router();
const {
  getAllHospitals,
  getHospitalById,
  updateHospital,
  updateInventory,
  initializeInventory,
  deleteHospital,
} = require("../controllers/hospitalController");
const {
  authMiddleware,
  checkUserType,
} = require("../middleware/authMiddleware");

router.get("/", getAllHospitals);
router.get("/:id", getHospitalById);
router.put("/:id", authMiddleware, checkUserType("hospital"), updateHospital);
router.put(
  "/:id/inventory",
  authMiddleware,
  checkUserType("hospital"),
  updateInventory
);
router.post(
  "/:id/inventory/initialize",
  authMiddleware,
  checkUserType("hospital"),
  initializeInventory
);
router.delete(
  "/:id",
  authMiddleware,
  checkUserType("hospital"),
  deleteHospital
);

module.exports = router;
