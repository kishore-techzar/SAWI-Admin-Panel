import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      await login(formData);
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Unable to sign in. Please verify your credentials.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#0D0C0C] flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Background Decorative Wave SVG - Exact Figma Specs */}
      <img
        src="/Assets/Bg/Login_Bg.svg"
        alt="Decorative background waves"
        className="pointer-events-none absolute max-w-none select-none -z-0"
        style={{
          width: '2154.59px',
          height: '701px',
          top: '157px',
          left: '-320px',
          opacity: 0.98,
        }}
      />

      {/* Main Content Area */}
      <div className="relative z-10 flex flex-col items-center gap-[-30px] w-full max-w-[417px] -translate-y-6">
        {/* Brand Logo */}
        <div className="flex items-center justify-center">
          <img
            src="/Assets/Common_Images/Sawi_logo.svg"
            alt="SAWI Logo"
            className="w-[310px] h-[200px] object-contain select-none"
          />
        </div>

        {/* Login Card */}
        <div
          className="w-full bg-[#0D0C0C]/90 border border-white/[0.10] rounded-[20px] backdrop-blur-md shadow-2xl -mt-8"
          style={{
            padding: '39px 37px',
          }}
        >
          {/* Header Texts */}
          <div className="text-center mb-[24px]">
            <h1 className="text-[28px] font-medium leading-none text-white font-['Outfit'] capitalize mb-[8px]">
              Sign In
            </h1>
            <p className="text-[14px] font-normal leading-normal text-[#ACAEAF] font-['Jost']">
              Use your admin account to manage SAWI.
            </p>
          </div>

          {/* Error Alert Box */}
          {errorMessage && (
            <div className="mb-[16px] p-3 rounded-[8px] bg-rose-500/10 border border-rose-500/20 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <p className="text-[12px] text-rose-300 font-['Jost'] leading-tight">
                {errorMessage}
              </p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-[24px]">
            {/* Email Field */}
            <Input
              label="Email"
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="JohnDoe@gmail.com"
            />

            {/* Password Field */}
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••••••"
              suffixIcon={showPassword ? EyeOff : Eye}
              onSuffixClick={() => setShowPassword((prev) => !prev)}
            />

            {/* Submit Button */}
            <div className="pt-[4px]">
              <Button type="submit" loading={loading}>
                Sign In
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

