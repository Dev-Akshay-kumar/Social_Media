import express from "express";
import { acceptConnectionRequest, getMyConnections, getMyConnectionsRequest, register, whatAreMyConnections } from "../controllers/user.controller.js";
import { login } from "../controllers/user.controller.js";
import multer from "multer";
import { upadateProfilePicture } from "../controllers/user.controller.js";
import { upadateUserProfile } from "../controllers/user.controller.js";
import { getUserAndProfile } from "../controllers/user.controller.js";
import { upadateProfileData } from "../controllers/user.controller.js";
import { getAllUsersProfile } from "../controllers/user.controller.js";
import { downloadProfile } from "../controllers/user.controller.js";
import { sendConnectionRequest } from "../controllers/user.controller.js";
const router = express.Router();    

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

router.route("/update_profile_picture").post(upload.single("profilePicture"), upadateProfilePicture);
router.route("/register").post(register);
router.route("/login").post(login);
router.route("/user_update").post(upadateUserProfile);
router.route("/get_user_and_profile").get(getUserAndProfile);
router.route("/update_profile_data").post(upadateProfileData);
router.route("/user/get_all_users").get(getAllUsersProfile);
router.route("/user/download_resume").get(downloadProfile);
router.route("/send_connection_request").post(sendConnectionRequest);
router.route("/getConnectionsRequests").get(getMyConnectionsRequest);
router.route("/user_connection_request").get(whatAreMyConnections);
router.route("/my_connections").get(getMyConnections);
router.route("/accept_connection_request").post(acceptConnectionRequest);
export default router;  