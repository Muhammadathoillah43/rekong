import { database } from "../firebaseConfig";
import { ref, get } from "firebase/database";

export const getUserData = async (uid) => {
  const snapshot = await get(ref(database, `Users/${uid}`));
  return snapshot.exists() ? snapshot.val() : null;
};
