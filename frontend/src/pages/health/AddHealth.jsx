import { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

export default function AddHealthRecord() {
  const [formData, setFormData] = useState({
    healthid: '',
    cowid: '',
    check_up_date: '',
    disease: '',
    medication: '',
    date_of_immunization: ''
  });

  const [cows, setCows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCows, setLoadingCows] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Fetch all cows when component loads
  useEffect(() => {
    fetchCows();
  }, []);

  const fetchCows = async () => {
    try {
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/cows/update_cows.php');
      const result = await response.json();

      if (result.success) {
        setCows(result.cows);
      }
    } catch (error) {
      console.error('Error fetching cows:', error);
    } finally {
      setLoadingCows(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/health/add_health.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        // Reset form
        setFormData({
          healthid: '',
          cowid: '',
          check_up_date: '',
          disease: '',
          medication: '',
          date_of_immunization: ''
        });
      } else {
        setMessage({ text: result.error || 'Error adding health record', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <AlertCircle className="text-green-600" size={32} />
          <h1 className="text-3xl font-bold text-gray-800">Add Health Record</h1>
        </div>

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg border ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border-green-200' 
              : 'bg-red-50 text-red-800 border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Health Record ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="healthid"
                value={formData.healthid}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                placeholder="e.g., H001"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Cow ID <span className="text-red-500">*</span>
              </label>
              {loadingCows ? (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50">
                  Loading cows...
                </div>
              ) : (
                <select
                  name="cowid"
                  value={formData.cowid}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
                >
                  <option value="">Select a cow</option>
                  {cows.map((cow) => (
                    <option key={cow.cowid} value={cow.cowid}>
                      {cow.cowid} - {cow.breed}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Check-up Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="check_up_date"
              value={formData.check_up_date}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Disease / Condition
              <span className="text-gray-500 text-sm ml-2">(Optional)</span>
            </label>
            <input
              type="text"
              name="disease"
              value={formData.disease}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="e.g., Foot and Mouth Disease, Mastitis"
            />
            <p className="text-xs text-gray-500 mt-1">Leave blank if this is a routine check-up</p>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Medication / Treatment
              <span className="text-gray-500 text-sm ml-2">(Optional)</span>
            </label>
            <textarea
              name="medication"
              value={formData.medication}
              onChange={handleChange}
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none"
              placeholder="e.g., Antibiotics, Vitamins, Dewormers"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Date of Immunization
              <span className="text-gray-500 text-sm ml-2">(Optional)</span>
            </label>
            <input
              type="date"
              name="date_of_immunization"
              value={formData.date_of_immunization}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
            <p className="text-xs text-gray-500 mt-1">Only fill if vaccination was given</p>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-blue-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm text-blue-700">
                  <strong>Note:</strong> Fields marked with <span className="text-red-500">*</span> are required. 
                  Disease, medication, and immunization date are optional and can be left blank for routine check-ups.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || loadingCows}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading || loadingCows
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 cursor-pointer'
            }`}
          >
            {loading ? 'Adding Health Record...' : 'Add Health Record'}
          </button>
        </div>
      </div>
    </div>
  );
}
