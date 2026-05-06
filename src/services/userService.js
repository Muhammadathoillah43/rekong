import { database } from "../firebaseConfig";
import { ref, get } from "firebase/database";

export const getUserData = async (uid) => {
  try {
    const snapshot = await get(ref(database, "Users/" + uid));
    return snapshot.exists() ? snapshot.val() : null;
  } catch (error) {
    throw new Error("Gagal mengambil data user");
  }
};
