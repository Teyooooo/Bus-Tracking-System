import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import { getDatabase, ref, get, child, set } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-database.js";


export const firebaseConfig = {
    apiKey: "AIzaSyAoH43v-lMSanIWiNf8mXzdPVe4F4eFRa0",
    authDomain: "bus-tracking-gps-90ae5.firebaseapp.com",
    databaseURL: "https://bus-tracking-gps-90ae5-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "bus-tracking-gps-90ae5",
    storageBucket: "bus-tracking-gps-90ae5.appspot.com",
    messagingSenderId: "255508073690",
    appId: "1:255508073690:web:eb220a1401572bfc4029e3"
}

export const appDB = initializeApp(firebaseConfig);
export const db = getDatabase();

export async function getPhoneNumber(path) {
    const dbRef = ref(db);
    try {
        const snapshot = await get(child(dbRef, `${path}/phoneNumber`));
        if (snapshot.exists()) {
            const data = snapshot.val();
            // console.log("Data found:", data); // Debugging line
            return data;
        } else {
            // console.log("No data available");
            return null; // return null if no data is available
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        return null; // return null in case of an error
    }
}

export async function getVacantSeats(path) {
    const dbRef = ref(db);
    try {
        const snapshot = await get(child(dbRef, `${path}/vacant_chairs`));
        if (snapshot.exists()) {
            const data = snapshot.val();
            // console.log("Data found:", data); // Debugging line
            return data;
        } else {
            // console.log("No data available");
            return null; // return null if no data is available
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        return null; // return null in case of an error
    }
}

export function updateChairs(path, seats){
    set(ref(db, `${path}/vacant_chairs`), seats)
}