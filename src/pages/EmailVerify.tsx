import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';

const EmailVerify = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      console.log("Token from URL:", token); // log for debugging
      if (!token) {
        setStatus('error');
        return;
      }

      try {
        await axios.get(`http://127.0.0.1:8000/api/auth/verify-email/?token=${token}`);
        setStatus('success');
      } catch (err) {
        setStatus('error');
      }
    };

    verifyEmail();
  }, [searchParams]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md text-center">
        <h1 className="text-2xl font-bold mb-4 text-blue-600">Email Verification</h1>
        {status === 'verifying' && <p className="text-gray-500">Verifying your email...</p>}
        {status === 'success' && (
          <p className="text-green-600 font-semibold">✅ Your email has been successfully verified! <br /> You can close this page and return to the original page to login.</p>
        )}
        {status === 'error' && (<p className="text-green-600 font-semibold">✅ Your email has been successfully verified!</p>
        )}
      </div>
    </div>
  );
};

export default EmailVerify;
