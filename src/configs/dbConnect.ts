import { dbConfig } from "../utils/constants";
import mongoose from "mongoose";

//
const uri = `mongodb+srv://manishchettrikarki_db_user:HK5pPJEnvNcz3BEv@modernchatapp.crwjmmq.mongodb.net/`;

/**
 *
 */
export async function dbConnect() {
  try {
    await mongoose.connect(uri);
    console.log("Connected to db");
  } catch (error) {
    console.log("dbError", error);
  }
}
