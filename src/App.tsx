import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Homepage from './pages/Homepage';
import CarsPage from './pages/CarsPage';
import CarDetailsPage from './pages/CarDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UserDashboard from './pages/UserDashboard';
import AddCarPage from './pages/AddCarPage';
import ChatPage from './pages/ChatPage';
import PaymentPage from './pages/PaymentPage';
import { UserProvider } from './context/UserContext';
import { CarsProvider } from './context/CarsContext';
import EmailVerify from './pages/EmailVerify';
import EditCarPage from './pages/EditCarPage';
import { ChatProvider } from './context/ChatContext';

function App() {
  return (
      <UserProvider>
        <CarsProvider>
          <ChatProvider>
            <Router>
              <div className="min-h-screen bg-gray-50 flex flex-col">
                <Header />
                <main className="flex-grow">
                  <Routes>
                    <Route path="/" element={<Homepage />} />
                    <Route path="/cars" element={<CarsPage />} />
                    <Route path="/cars/:slug" element={<CarDetailsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/dashboard" element={<UserDashboard />} />
                    <Route path="/add-car" element={<AddCarPage />} />
                    <Route path="/messages" element={<ChatPage />} />
                    <Route path="/payment" element={<PaymentPage />} />
                    <Route path="/email-verify" element={<EmailVerify />} />
                    <Route path="/edit-car/:slug" element={<EditCarPage />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </Router>
          </ChatProvider>
        </CarsProvider>
      </UserProvider>
  );
}

export default App;