import  { useState } from 'react';
import { supabase } from '../supabaseClient';
import { useLocation, useNavigate } from 'react-router-dom';
export default function Login() {

  const [status, setStatus] = useState({ type: '', message: '' });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || '/admin';
  

async function handleSubmit(event) {
  event.preventDefault();

  setStatus({ type: '', message: '' });

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    console.error("Login error:", error.message);

    setStatus({
      type: 'error',
      message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    });

    return;
  }

  setStatus({
    type: 'success',
    message: 'تم تسجيل الدخول بنجاح!',
  });

  navigate(fromPath, { replace: true });
}

  return (
    <main className="login-page min-h-screen bg-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {status.message && (
          <div
            className={`mb-4 p-4 text-sm rounded-lg border font-medium text-right ${
              status.type === 'success'
                ? 'text-green-800 bg-green-100 border-green-300'
                : 'text-red-800 bg-red-100 border-red-300'
            }`}
          >
            {status.message}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="w-full rounded-lg bg-white p-8 shadow-md"
        >
          <h1 className="mb-2 text-center text-2xl font-bold">تسجيل الدخول</h1>
          <p className="mb-6 text-center text-gray-600">
            أدخل بريدك الإلكتروني وكلمة المرور
          </p>

          <label htmlFor="email" className="mb-2 block font-medium">
            البريد الإلكتروني
          </label>
          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}

            className="mb-4 w-full rounded border border-gray-300 p-3"
          />

          <label htmlFor="password" className="mb-2 block font-medium">
            كلمة المرور
          </label>  
          <input
            id="password"
            type="password"
            placeholder="أدخل كلمة المرور"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-6 w-full rounded border border-gray-300 p-3"
          />

          <button
            type="submit"
            className="w-full rounded bg-green-700 p-3 font-bold text-white hover:bg-green-800"
          >
            أدخل يزعيم
          </button>
        </form>
      </div>
    </main>
  );
}