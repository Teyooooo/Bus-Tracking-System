import { getPhoneNumber, getVacantSeats, updateChairs } from "./firebaseDB.js"

var totalAmount, phoneNumber, vacantChairs, bookedChairs, date, path, newFormatPhoneNumber;

const fileUpload = document.querySelector("#confirmation_receipt");
const uploadBox = document.querySelector("#label_confirmation")
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');
const recognizedTextArray = [];

function getURLParams(){
    const url = window.location.href
    const urlObj = new URL(url)
    const params = new URLSearchParams(urlObj.search)
    return params
}

function copyBtnPhone(){
    const inputFieldPhone = document.querySelector("#phone_number");
    const copyButtonPhone = document.querySelector("#phone_number_btn");
    const textPhone = inputFieldPhone.value;

    inputFieldPhone.addEventListener("focus", () => inputFieldPhone.select());

    copyButtonPhone.addEventListener("click", () => {
        inputFieldPhone.select();
        navigator.clipboard.writeText(textPhone);

        inputFieldPhone.value = "Copied!";
        setTimeout(() => (inputFieldPhone.value = textPhone), 2000);
    });
}

function copyBtnTotal(){
    const inputFieldTotal = document.querySelector("#total_amount");
    const copyButtonTotal = document.querySelector("#total_amount_btn");
    const textTotal = inputFieldTotal.value;

    inputFieldTotal.addEventListener("focus", () => inputFieldTotal.select());

    copyButtonTotal.addEventListener("click", () => {
        inputFieldTotal.select();
        navigator.clipboard.writeText(textTotal);

        inputFieldTotal.value = "Copied!";
        setTimeout(() => (inputFieldTotal.value = textTotal), 2000);
    });
}

function searchInArray(array, searchTerms) {
    return array.some(text => 
        searchTerms.every(term => text.includes(term))
    );
}

function countOccurrences(text, searchTerm) {
    const regex = new RegExp(searchTerm, 'g');
    return (text.match(regex) || []).length;
}

function updateProgress(progress) {
    progressBar.style.width = `${progress * 100}%`;
}

// function getDate(){
//     // Create a new Date object
//     const date = new Date();

//     // Options for formatting the date
//     const options = { year: 'numeric', month: 'short', day: 'numeric' };

//     // Format the date using toLocaleDateString
//     const formattedDate = date.toLocaleDateString('en-US', options);

//     return formattedDate;
// }

function getDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const day = date.getDate().toString().padStart(2, '0'); // Pad single-digit days with 0

    return `${month} ${day}, ${year}`;
}


async function setUp(){
    const value = getURLParams()
    path = value.get('busName')
    totalAmount = value.get('totalAmount')
    bookedChairs = value.get('seats')    

    // console.log(path)
    // console.log(totalAmount)
    // console.log(bookedChairs)
    
    phoneNumber = await getPhoneNumber(path);
    // console.log(phoneNumber);

    vacantChairs = await getVacantSeats(path);
    // console.log(vacantChairs)
    
    document.querySelector("#phone_number").value = phoneNumber
    document.querySelector("#total_amount").value = totalAmount

    date = getDate();
    
    console.log(date)



    newFormatPhoneNumber = `+63${phoneNumber.slice(1)}`;

    console.log(newFormatPhoneNumber)
}

window.onload = setUp()




setTimeout(() => {
    copyBtnPhone()
    copyBtnTotal()
}, 2000)

fileUpload.addEventListener('change', (event) => {
    uploadBox.textContent = "Wait a seconds..."
    const file = event.target.files[0];
    progressContainer.style.display = 'block';
    window.scrollTo(0, document.body.scrollHeight);
    updateProgress(0);
    
    Tesseract.recognize(file, 'eng', { 
        logger: m => {
            // console.log(m);
            if (m.status === 'recognizing text') {
                updateProgress(m.progress);
            }
        }
    })
    .then(({ data: { text } }) => {
        const textNoSpace = text.replace(/\s/g, '');
        recognizedTextArray.push(text);
        console.log('Recognized Text:', recognizedTextArray[recognizedTextArray.length-1]);

        // Extract the phone number using a regular expressions
        const phoneMatch = textNoSpace.match(/\+63\s*(\d{3})\s*(\d{3})\s*(\d{4})/);
        console.log(phoneMatch);

        // Extract the phone number using a regular expressions that starts with 09
        const phoneMatch2 = textNoSpace.match(/09\d{2}\s?\d{3}\s?\d{4}/);
        // const newFormatPhoneMatch2 = `+63${phoneMatch2[0].slice(1)}`
        console.log(phoneMatch2);

         // Extract the reference number using a regular expression
        const refNoMatch = text.match(/Ref No\.\s*([\d\s]{12,})/);
        let refNo = refNoMatch ? refNoMatch[1].trim() : null;

        // Log the extracted reference number
        const value = localStorage.getItem('refNum');

        // Check if the value exists
        if (value === null || value !== refNo) {
            console.log("Value exists:", value);
            console.log("Reference Number:", refNo);
            
            if ((phoneMatch !== null && phoneMatch[0] === newFormatPhoneNumber) || `+63${phoneMatch2[0].slice(1)}` === newFormatPhoneNumber) {
                console.log("phone number is correct")

                const searchTerms = [totalAmount, date];
                const found = searchInArray(recognizedTextArray, searchTerms);

                if(found){
                    const occurrences = countOccurrences(text, totalAmount);
                    if (occurrences === 2) {
                        // console.log("occurrences of " + totalAmount + " is 2")
                        let newVacantChairs = vacantChairs - bookedChairs
                        // console.log(newVacantChairs)
                        updateChairs(path, newVacantChairs)
                        localStorage.setItem('refNum', refNo);
                        window.location.href = "../html/confirmed.html"
                    } 
                    progressContainer.style.display = 'none';
                }
                else{
                    alert("Wrong Receipt")
                    window.location.reload();
                }
            }else{
                alert("Wrong Receipt")
                window.location.reload();
            }
            
        } else {
            alert("Receipt was used")
            window.location.reload();
        }
        

    })
    .catch(error => {
        console.error('Error:', error);
        progressContainer.style.display = 'none';
    });
});
