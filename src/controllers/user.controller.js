import { asyncHandler } from "../utils/asyncHandler.js"
import { APIError } from "../utils/ApiError.js"
import { User } from "../models/user.model.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"

import { ApiResponse } from "../utils/ApiResponse.js"
const registerUser = asyncHandler(async (req, res) => {
    // get user details
    // validation - not empty
    //check if user already exist
    // check for images check for avtar
    //upload them to cloudinary
    //create user object-create entry in db
    //remove password and refresh token field from response
    //check for user creation 
    //return respone

    const { fullName, email, username, password } = req.body

    console.log("email: ", email)

    // if(fullName === ""){
    //     throw new ApiError(400, "full name required")
    // }

    if (
        [fullName, email, username, password].some((field) => field?.trim() === "")
    ) {
        throw new APIError(400, "All fiels are required")
    }

    const existedUser =await User.findOne({
        $or: [{ username }, { email }]
    })

    if (existedUser) {
        throw new APIError(400, "User already exists")
    }

    const avatarLocalPath = req.files?.avatar[0]?.path
    const coverImageLocalPath = req.files?.coverImage[0]?.path;
    if (!avatarLocalPath) {
        throw new APIError(400, "Avatar required")
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath)


    const coverImage = await uploadOnCloudinary(coverImageLocalPath)

    if (!avatar) {
        throw new APIError(400, "Avatar required")
    }

    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase()
    })
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if (!createdUser) {
        throw new APIError(500, "Somthing went to wrong")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User Registered")
    )
})

export { registerUser }