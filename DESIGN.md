# AgriSense AI - Design Document

## 1. Overview

AgriSense AI is a web-based smart farming assistant designed to empower farmers in Pakistan with modern, AI-driven tools and insights. The application provides functionalities for crop disease diagnosis, irrigation scheduling, and real-time agricultural advice. It is a Progressive Web App (PWA) built to be responsive and functional even in low-connectivity environments, with a user interface available in both English and Urdu.

## 2. Goals and Objectives

*   **Provide Actionable Insights**: Offer farmers AI-powered tools to make informed decisions about crop health and resource management.
*   **Increase Accessibility**: Deliver critical agricultural information through an easy-to-use interface, supporting both English and Urdu to cater to a diverse user base.
*   **Enhance Productivity**: Help farmers optimize irrigation, detect diseases early, and get expert advice quickly to improve crop yield and reduce losses.
*   **Modernize Farming Practices**: Introduce data-driven and AI-assisted techniques to traditional farming workflows.
*   **Ensure Offline Functionality**: Provide a reliable experience, allowing core features to function in areas with poor or intermittent internet connectivity.

## 3. Target Audience

The primary users are farmers in Pakistan who own a smartphone and are looking for ways to improve their farming practices. The app is designed to be intuitive for users with varying levels of technical literacy.

## 4. Key Features

*   **Authentication**: Secure user registration and login using Firebase Authentication (Email & Password). User sessions are managed to keep them logged in.
*   **Dashboard**: A central hub providing a quick overview of crop health trends, irrigation logs, weather alerts, and a history of past crop analyses.
*   **Crop Disease Diagnosis**: Users can upload a photo of a crop, and an AI model analyzes the image to identify potential diseases, estimate the confidence of the diagnosis, and provide treatment advice in the selected language.
*   **Irrigation Scheduler**: A tool that provides personalized irrigation recommendations based on crop type, soil type, and land area. It also includes a local weather widget.
*   **AI Chat Advisor**: A conversational AI assistant that can answer farmers' questions on a wide range of agricultural topics in either English or Urdu.
*   **User Profile & Settings**: Allows users to manage their personal information, such as name, location, and cultivated crops, which is saved to their Firestore profile.
*   **Multi-language Support**: The entire UI can be toggled between English and Urdu.

## 5. Technology Stack

*   **Framework**: [Next.js](https://nextjs.org/) (App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **UI Library**: [React](https://react.dev/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [ShadCN/UI](https://ui.shadcn.com/)
*   **Generative AI**: [Google Genkit](https://firebase.google.com/docs/genkit)
*   **Backend & Database**: [Firebase](https://firebase.google.com/)
    *   **Authentication**: Firebase Authentication
    *   **Database**: Cloud Firestore
*   **Form Management**: [React Hook Form](https://react-hook-form.com/) with [Zod](https://zod.dev/) for validation.
*   **Charting**: [Recharts](https://recharts.org/)

## 6. Architecture

The application follows a modern web architecture leveraging server-side rendering (SSR) and client-side interactivity provided by Next.js.

### 6.1. Frontend Architecture

*   **Project Structure**: The code is organized within the `src` directory. The Next.js App Router is used, with pages and layouts located in `src/app`.
    *   `(app)`: Route group for authenticated pages.
    *   `src/components`: Reusable React components.
    *   `src/firebase`: Firebase configuration, providers, and hooks.
    *   `src/ai`: Genkit AI flows and configuration.
    *   `src/lib`: Utility functions, translations, and placeholder data.
    *   `src/context`: React context for global state management (e.g., language).
*   **Component Model**: The UI is built with a mix of Server Components (for static content and data fetching) and Client Components (`"use client"`) for interactive elements.
*   **State Management**:
    *   Local component state is managed with `useState` and `useReducer`.
    *   Global state for language preference is managed via React Context in `src/context/language-context.tsx`.
    *   Real-time data from Firestore is managed using custom hooks (`useDoc`, `useCollection`).

### 6.2. Backend & Database Architecture

*   **Backend-as-a-Service (BaaS)**: Firebase provides the entire backend, eliminating the need for a custom server.
*   **Data Model**: Cloud Firestore is used as the NoSQL database. The data is structured around users.
    *   `users/{userId}`: A document storing profile information for a specific user (name, email, location).
    *   `users/{userId}/cropAnalyses/{analysisId}`: A subcollection storing the history of all crop diagnoses performed by that user.
*   **Security**: Firestore Security Rules (`firestore.rules`) are used to protect user data, ensuring that users can only read and write their own information.

### 6.3. AI Integration

*   **Genkit Flows**: Server-side AI logic is encapsulated in Genkit flows located in `src/ai/flows`.
    *   `crop-disease-diagnosis.ts`: Takes an image data URI and returns a JSON object with the disease, confidence, and advice.
    *   `ai-chat-advisor.ts`: Takes a text query and language, and returns a text-based response.
*   **API Layer**: The Genkit flows are exposed as server functions that can be called directly from Client Components in the Next.js application, simplifying the frontend-to-AI communication.

## 7. Future Improvements

*   **Real-time Weather API**: Replace the mock weather data with a real-time weather service to provide accurate forecasts.
*   **Image Storage**: Implement Firebase Storage to upload and store user-submitted crop images instead of passing large data URIs.
*   **Dynamic Dashboard**: Connect the "My Crops" and "Weather Alerts" tabs on the dashboard to dynamic data sources.
*   **Push Notifications**: Implement push notifications for critical weather alerts or pest warnings.
*   **Offline Data Sync**: Enhance offline capabilities by leveraging Firestore's persistence to allow users to create and edit data while offline, which will sync automatically when they reconnect.
