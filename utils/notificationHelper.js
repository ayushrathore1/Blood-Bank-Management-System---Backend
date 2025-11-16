// Basic notification helper - can be expanded with email/SMS services later

const notifyDonors = async (bloodGroup, location) => {
  // This will be expanded in future versions with actual notification service
  console.log(
    `Notifying donors with blood group ${bloodGroup} in ${location.city}`
  );
  return {
    success: true,
    message: "Donors notified successfully",
  };
};

const notifyHospitals = async (bloodGroup, location) => {
  console.log(
    `Notifying hospitals with blood group ${bloodGroup} in ${location.city}`
  );
  return {
    success: true,
    message: "Hospitals notified successfully",
  };
};

const notifySeeker = async (seekerId, message) => {
  console.log(`Notifying seeker ${seekerId}: ${message}`);
  return {
    success: true,
    message: "Seeker notified successfully",
  };
};

module.exports = {
  notifyDonors,
  notifyHospitals,
  notifySeeker,
};
