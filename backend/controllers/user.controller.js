import bcrypt from "bcrypt";
import User from "../models/user.model.js";
import crypto from "crypto";
import Profile from "../models/profile.model.js";
import PDFDocument from "pdfkit";
import { connections } from "mongoose";
import ConnectionRequest from "../models/connections.model.js";
import { getFileBuffer, storeFile } from "../utils/gridfs.js";

const convertUserDataToPDF = async (userData) => {
    const doc = new PDFDocument();

    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));

    const picture = userData.userId.profilePicture;
    try {
        if (picture && /^[a-f\d]{24}$/i.test(picture) && (await getFileBuffer(picture))) {
            doc.image(await getFileBuffer(picture), { align: 'center', width: 100 });
        } else if (picture && !picture.startsWith("http")) {
            doc.image(`uploads/${picture}`, { align: 'center', width: 100 });
        } else if (picture) {
            const res = await fetch(picture);
            const buffer = Buffer.from(await res.arrayBuffer());
            doc.image(buffer, { align: 'center', width: 100 });
        }
    } catch (e) {
        console.log("Could not load profile picture:", e.message);
    }
    doc.moveDown(2);
    doc.fontSize(14).text(`Name: ${userData.userId.name}`);
    doc.fontSize(14).text(`Username: ${userData.userId.username}`);
    doc.fontSize(14).text(`Email: ${userData.userId.email}`);
    doc.fontSize(14).text(`Bio: ${userData.bio || 'N/A'}`);
    doc.fontSize(14).text(`Current Position: ${userData.currPost || 'N/A'}`);

    doc.fontSize(14).text('Past Work:', { underline: true });
    userData.pastWork.forEach((work, index) => {
        doc.fontSize(12).text(`${index + 1}. Company: ${work.company}, Position: ${work.position}, Years: ${work.years}`);
    });
    doc.end();
    await new Promise((resolve) => doc.on("end", resolve));
    const pdfBuffer = Buffer.concat(chunks);
    return await storeFile(pdfBuffer, { filename: "resume.pdf", contentType: "application/pdf" });
}

const register = async (req, res) => {
    try {
        let { name, email, password, username } = req.body;

        if (!name || !email || !password || !username) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hashPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashPassword,
            username,
        });
        await newUser.save();

        const profile = new Profile({
            userId: newUser._id
        });

        await profile.save();
        res.status(201).json({ message: "User registered successfully" });

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = crypto.randomBytes(32).toString('hex');

        await User.updateOne({ _id: user._id }, { $set: { token } });

        res.status(200).json({ message: "Login successful", token });

    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const upadateProfilePicture = async (req, res) => {
    try {
        const { token } = req.body;

        const user = await User.findOne({ token });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const id = await storeFile(req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });
        user.profilePicture = id;
        await user.save();
        res.status(200).json({ message: "Profile picture updated successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const upadateUserProfile = async (req, res) => {
    try {
        const { token, ...newUserData } = req.body;

        const user = await User.findOne({ token: token });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const { username, email } = newUserData;

        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            if (existingUser && existingUser._id.toString() !== user._id.toString()) {
                return res.status(400).json({ message: "Username or email already exists" });
            }
        }

        Object.assign(user, newUserData);
        await user.save();

        res.status(200).json({ message: "user updated successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};
const getUserAndProfile = async (req, res) => {
    try {
        const token = req.query.token || req.body?.token;

        const user = await User.findOne({ token });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const userProfile = await Profile.findOne({ userId: user._id })
            .populate("userId", "name email username profilePicture");

        res.status(200).json({
            userProfile: {
                ...userProfile.toObject(),
                user: {
                    _id: user._id,
                    name: user.name,
                    username: user.username,
                    email: user.email,
                    profilePicture: user.profilePicture,
                    createdAt: user.createdAt,
                },
            },
        });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const upadateProfileData = async (req, res) => {
    try {
        const { token, ...newProfileData } = req.body;

        const userProfile = await User.findOne({ token });  // find the user by token
        if (!userProfile) {
            return res.status(404).json({ message: "User not found" });
        }

        const profile_to_update = await Profile.findOne({ userId: userProfile._id }); // find the profile of the user by userId
        Object.assign(profile_to_update, newProfileData);

        await profile_to_update.save();

        res.status(200).json({ message: "Profile data updated successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const getAllUsersProfile = async (req, res) => {
    try {
        const allUsersProfile = await Profile.find().populate("userId", "name email username profilePicture");
        res.status(200).json({ allUsersProfile });
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
};

const downloadProfile = async (req, res) => {
    try {
        const user_Id = req.query.id;
        const userProfile = await Profile.findOne({ userId: user_Id }).populate("userId", "name email username profilePicture");

        if (!userProfile) {
            return res.status(404).json({ message: "Profile not found" });
        }

        const outputPath = await convertUserDataToPDF(userProfile);

        return res.status(200).json({ "message": outputPath });
    }
    catch (error) {
        console.log(error);
        res.status(500).json({ error: error.message });
    }
}

const sendConnectionRequest = async (req, res) => {
    const { token, connectionId } = req.body;

    try {
        const user = await User.findOne({ token });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        const connectionUser = await User.findOne({ _id: connectionId });

        if(!connectionUser){
            return res.status(404).json({message:"connection user not found"});
        }
        if (user._id.toString() === connectionUser._id.toString()) {
            return res.status(400).json({ message: "You cannot send a connection request to yourself" });
        }
        const existingRequest = await ConnectionRequest.findOne({
            $or: [
                { userId: user._id, connectionId: connectionUser._id },
                { userId: connectionUser._id, connectionId: user._id },
            ],
        });
        if(existingRequest){
            if (existingRequest.status_accepted === true) {
                return res.status(400).json({ message: "You are already connected" });
            }
            return res.status(400).json({ message: "Request already sent" });
        }
        const requestPair = [user._id, connectionUser._id]
            .sort((a, b) => String(a).localeCompare(String(b)))
            .map(String)
            .join(":");
        const request = new ConnectionRequest({
            userId: user._id,
            connectionId: connectionUser._id,
            requestPair,
        });
        await request.save();
        return res.status(200).json({message:"request sent"})
    }catch(err){
        return res.status(500).json({message: err.message});
    }
}

const getMyConnectionsRequest = async (req, res) => {
    try {
        const token = req.query.token || req.body?.token;

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const connections = await ConnectionRequest.find({
            userId: user._id
        }).populate(
            "connectionId",
            "name username email profilePicture"
        );

        return res.status(200).json({
            connections
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};

const whatAreMyConnections = async (req, res) => {
    try {
        const token = req.query.token || req.body?.token;

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const requests = await ConnectionRequest.find({
            connectionId: user._id,
            status_accepted: null,
        }).populate(
            "userId",
            "name username email profilePicture"
        );

        res.status(200).json({
            requests
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};
const getMyConnections = async (req, res) => {
    try {
        const token = req.query.token || req.body?.token;

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const sent = await ConnectionRequest.find({
            userId: user._id,
            status_accepted: true,
        }).populate("connectionId", "name username email profilePicture");

        const received = await ConnectionRequest.find({
            connectionId: user._id,
            status_accepted: true,
        }).populate("userId", "name username email profilePicture");

        const connections = [
            ...sent.map((r) => r.connectionId),
            ...received.map((r) => r.userId),
        ];

        res.status(200).json({ connections });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const acceptConnectionRequest= async(req,res)=>{
    try {
        const { token ,requestId,action_type } = req.body;

        const user = await User.findOne({ token });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        const connection = await ConnectionRequest.findOne({
            _id: requestId
        });
        if(!connection){
            return res.status(404).json({message:"connection not found"});
        }

        connection.status_accepted = action_type === 'accepted';
        await connection.save();
        return res.json({message:"Request updated"})
    }
    catch (err) {
        res.status(500).json({
            message: err.message                    
        }); 
    }
}

export { register, login, upadateProfilePicture, upadateUserProfile, getUserAndProfile, upadateProfileData, getAllUsersProfile, downloadProfile,sendConnectionRequest
, getMyConnectionsRequest, whatAreMyConnections, acceptConnectionRequest, getMyConnections
 };