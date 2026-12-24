
# 📱 Railway Gate Tracker (RGT)

**Railway Gate Tracker (RGT)** is a React Native Android application designed to provide real-time tracking of railway gates and train movements. It integrates GPS-based gate detection, station proximity analysis, and live train data scraping from NTES to enhance commuter safety and convenience.

Original project by Arun B M: https://github.com/ad714/railway-gate-tracker

---

## 🚀 Features

- **Railway Gate Detection**: Utilizes GPS coordinates to identify railway gates along a user's route.
- **Station Proximity Analysis**: Determines nearby railway stations and junctions relative to detected gates.
- **Real-Time Train Data**: Fetches live train running information, including delays and schedules, by scraping the NTES website.
- **User Trip Matching**: Aligns user trips with train schedules to predict potential gate closures.
- **Interactive Map View**: Displays railway routes and gate locations using Google Maps integration.
- **Notifications**: Alerts users about approaching trains and potential gate closures based on their location and trip details.

---

## 🛠️ Tech Stack

- **Frontend**: React Native (Android)
- **Backend**: Python (for gate detection and NTES data scraping)
- **Mapping**: Google Maps API, `react-native-maps`
- **Data Handling**: Custom APIs for station data and train status updates

---

## 📂 Project Structure

```
Railway-Gate-Tracker-RGT/
├── android/                # Android-specific files
├── ios/                    # iOS-specific files (future support)
├── backend/                # Python scripts for gate detection and data scraping
├── src/                    # React Native source code
│   ├── components/         # Reusable UI components
│   ├── screens/            # Application screens
│   └── utils/              # Utility functions
├── assets/                 # Images, icons, and other assets
├── App.tsx                 # Entry point of the application
├── package.json            # Project metadata and dependencies
└── README.md               # Project documentation
```

---

## ⚙️ Setup Instructions

### Prerequisites

- Node.js (v14 or above)
- npm or yarn
- Python 3.x
- Android Studio with emulator or a physical Android device
- Git

### Installation

1. **Clone the Repository**

```bash
git clone https://github.com/ad714/Railway-Gate-Tracker-RGT.git
cd Railway-Gate-Tracker-RGT
```

2. **Install Dependencies**

```bash
npm install
# or
yarn install
```

3. **Set Up Android Environment**

- Ensure Android Studio is installed with the necessary SDKs.
- Start an Android emulator or connect a physical device with USB debugging enabled.

4. **Run the Application**

```bash
npx react-native run-android
```

5. **Backend Setup**

- Navigate to the `backend/` directory.
- Install required Python packages:

```bash
pip install -r requirements.txt
```

- Run the backend scripts to start gate detection and data scraping services.

---

## 🧪 Testing

- **Frontend Testing**: Utilize Jest for unit testing React Native components.
- **Backend Testing**: Implement unit tests for Python scripts using `unittest` or `pytest`.

---

## 📈 Future Enhancements

- Expand support to iOS devices.
- Integrate machine learning models for more accurate train arrival predictions.
- Enhance UI/UX with detailed animations and user feedback mechanisms.
- Implement offline capabilities for areas with limited connectivity.

---

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any enhancements or bug fixes.

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
