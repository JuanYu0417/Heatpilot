# Heatpilot
## install indepencies
```bash
npm install @react-navigation/native @react-navigation/native-stack

npx expo install react-native-screens react-native-safe-area-context

npx expo install @react-native-async-storage/async-storage expo-secure-store

npm install @tanstack/react-query axios zustand react-native-paper
```


## Open-Meteo API

Open-Meteo is an open API platform that provides free weather data. It is suitable for weather applications, Internet of Things (IoT) projects, and personal development projects.

**Official Website:** [Open-Meteo](https://open-meteo.com/)

│
├── App.tsx
├── app.json
├── package.json
│
├── components/
│   ├── DeviceCard.tsx
│   ├── SwitchControl.tsx
│   ├── TimerForm.tsx
│   └── TimerList.tsx
│
├── screens/
│   ├── HomeScreen.tsx
│   └── TimerScreen.tsx
│
├── services/
│   └── api.ts
│
├── types/
│   └── device.ts
│
└── backend/
    ├── server.js
    ├── switchbot.js
    ├── scheduler.js
    └── database.js