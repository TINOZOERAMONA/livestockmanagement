
import { useState, useEffect } from 'react';
import { ChevronDown, Home, Activity, Users, Heart, Search, Edit2, X, Save, } from 'lucide-react';
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
ChartJS.register(ArcElement, Tooltip, Legend);

const statusColors = {
  'healthy': '#4ade80',    // green
  'sick': '#f87171',       // red
  'pregnant': '#facc15',   // yellow
  'lactating': '#60a5fa',  // blue
  'dry': '#c084fc',        // purple
  'normal': '#34d399'      // emerald
};

function HealthReport() {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  

  useEffect(() => {
    fetch("http://localhost/livestockmanagement/BACKEND/report_health.php")
      .then(res => {
        if (!res.ok) {
          throw new Error('Network response was not ok');
        }
        return res.json();
      })
      .then(data => {
        if (data.success) {
          const labels = data.data.map(item => item.status);
          const counts = data.data.map(item => item.count);
          
          // Generate colors based on status names
          const colors = labels.map(status => 
            statusColors[status.toLowerCase()] || '#94a3b8' // default gray
          );

          setChartData({
            labels: labels.map(label => 
              label.charAt(0).toUpperCase() + label.slice(1)
            ),
            datasets: [
              {
                data: counts,
                backgroundColor: colors,
                borderColor: '#ffffff',
                borderWidth: 2,
                hoverOffset: 10
              },
            ],
          });
        } else {
          setError(data.error || 'Failed to load data');
        }
      })
      .catch(err => {
        setError('Failed to fetch health data. Please check your connection.');
        console.error('Error:', err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          font: {
            size: 12
          }
        }
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} cows (${percentage}%)`;
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">Loading health data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          <p className="font-medium">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!chartData) {
    return (
      <div className="p-6">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Cow Health Status Distribution</h2>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="w-full md:w-2/3 lg:w-1/2 mx-auto">
          <Pie data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}

function AddCow() {
  const [formData, setFormData] = useState({
    cowid: '',
    breed: '',
    weight: '',
    status: '',
    DOB: ''
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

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
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/cows/add_cows.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setFormData({
          cowid: '',
          breed: '',
          weight: '',
          status: '',
          DOB: ''
        });
      } else {
        setMessage({ text: result.error || 'Error adding cow', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Register New Cow</h1>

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
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Cow ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="cowid"
              value={formData.cowid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter cow ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Breed <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="breed"
              value={formData.breed}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter breed"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Weight (kg) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              name="weight"
              value={formData.weight}
              onChange={handleChange}
              required
              step="0.01"
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter weight in kg"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
            >
              <option value="">Select status</option>
              <option value="healthy">Healthy</option>
              <option value="sick">Sick</option>
              <option value="pregnant">Pregnant</option>
              <option value="lactating">Lactating</option>
              <option value="dry">Dry</option>
              <option value="normal">Normal</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Date of Birth <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="DOB"
              value={formData.DOB}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 cursor-pointer'
            }`}
          >
            {loading ? 'Adding Cow...' : 'Add Cow'}
          </button>
        </div>
      </div>
    </div>
  );
}


function AddHealth() {
  const [formData, setFormData] = useState({
    healthid: '',
    cowid: '',
    check_up_date: '',
    disease: '',
    medication: '',
    date_of_immunization: ''
    
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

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
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Add Health Record</h1>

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
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Health ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="healthid"
              value={formData.healthid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter health ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Cow ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="cowid"
              value={formData.cowid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter cow ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              check_up_date <span className="text-red-500">*</span>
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
              Disease <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="disease"
              value={formData.disease}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter disease name"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Medication <span className="text-red-500">*</span>
            </label>
            <textarea
              name="medication"
              value={formData.medication}
              onChange={handleChange}
              required
              rows="3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter medication"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              date_of_immunization<span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="date_of_immunization"
              value={formData.date_of_immunization}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          

          

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading 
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

function AddBreedingRecord() {
  const [formData, setFormData] = useState({
    breedingid: '',
    cowid: '',
    mating_date: '',
    bull_used: '',
    calving_date: '',

    
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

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
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/breeding/add_breeding.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setFormData({
          breedingid: '',
          cowid: '',
          mating_date: '',
          bull_used: '',
          calving_date: '',
        });
      } else {
        setMessage({ text: result.error || 'Error adding breeding record', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Add Breeding Record</h1>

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
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Breeding ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="breedingid"
              value={formData.breedingid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter breeding ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Cow ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="cowid"
              value={formData.cowid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter cow ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              mating_date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="mating_date"
              value={formData.mating_date}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Bull used <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="bull_used"
              value={formData.bull_used}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter bull used"
            />
          </div>

          
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              calving_date<span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="calving_date"
              value={formData.calving_date}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          

          

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 cursor-pointer'
            }`}
          >
            {loading ? 'Adding Breeding Record...' : 'Add Breeding Record'}
          </button>
        </div>
      </div>
    </div>
  );
}



function AddExpenseRecord() {
  const [formData, setFormData] = useState({
    transactionid: '',
    type: '',
    description: '',
    amount: '',
    transaction_date: '',

    
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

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
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/expenses/add_expenses.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setFormData({
          transactionid: '',
          type: '',
          description: '',
          amount: '',
          transaction_date: '',
        });
      } else {
        setMessage({ text: result.error || 'Error adding expense record', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Add Expense Record</h1>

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
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Trasaction ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="transactionid"
              value={formData.transactionid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter transaction ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Type <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Type of Expense"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              description <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
               placeholder="Enter Description"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Amount <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Amount"
            />
          </div>

          
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              transaction_date<span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="transaction_date"
              value={formData.transaction_date}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          

          

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 cursor-pointer'
            }`}
          >
            {loading ? 'Adding Expense Record...' : 'Add Expense Record'}
          </button>
        </div>
      </div>
    </div>
  );
}



function AddFeedingRecord() {
  const [formData, setFormData] = useState({
    feedingid: '',
    cowid: '',
    feed_type: '',
    quantity: '',
    feeding_date: '',

    
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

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
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/feeding/add_feeding.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setFormData({
          feedingid: '',
          cowid: '',
          feed_type: '',
          quantity: '',
          feeding_date: '',
        });
      } else {
        setMessage({ text: result.error || 'Error adding feeding record', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Add Feeding Record</h1>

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
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Feeding ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="feedingid"
              value={formData.feedingid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter feeding ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              cowid <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="cowid"
              value={formData.cowid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Cow ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              feed_type <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="feed_type"
              value={formData.feed_type}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
               placeholder="Enter Feed Type"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              quantity <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Quantity"
            />
          </div>

          
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              feeding_date<span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="feeding_date"
              value={formData.feeding_date}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
            />
          </div>

          

          

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 cursor-pointer'
            }`}
          >
            {loading ? 'Adding Feeding Record...' : 'Add Feeding Record'}
          </button>
        </div>
      </div>
    </div>
  );
}


function AddWorkerRecord() {
  const [formData, setFormData] = useState({
    workerid: '',
    names: '',
    role: '',
    contact: '',

    
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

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
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/workers/add_workers.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setFormData({
          workerid: '',
          names: '',
          role: '',
          contact: '',
        });
      } else {
        setMessage({ text: result.error || 'Error adding worker record', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Add Worker Record</h1>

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
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Worker ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="workerid"
              value={formData.workerid}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Worker ID"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Names <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="names"
              value={formData.names}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Worker's Names"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Role <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
               placeholder="Enter Worker's Role"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-2">
              Contact <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="contact"
              value={formData.contact}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Enter Worker's Contact"
            />
          </div>

          

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition ${
              loading 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 cursor-pointer'
            }`}
          >
            {loading ? 'Adding Worker Record...' : 'Add Worker Record'}
          </button>
        </div>
      </div>
    </div>
  );
}





function UpdateCow() {
  const [cows, setCows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [editingCow, setEditingCow] = useState(null);
  const [formData, setFormData] = useState({
    cowid: '',
    breed: '',
    weight: '',
    status: '',
    DOB: ''
  });

  useEffect(() => {
    fetchCows();
  }, []);

  const fetchCows = async (search = '') => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const url = search 
        ? `http://localhost/livestockmanagement/BACKEND/cows/update_cows.php?search=${encodeURIComponent(search)}`
        : 'http://localhost/livestockmanagement/BACKEND/cows/update_cows.php';
      
      console.log('Fetching from URL:', url);
      
      const response = await fetch(url);
      const result = await response.json();
      
      console.log('Response:', result);

      if (result.success) {
        setCows(result.cows);
        if (result.count === 0) {
          setMessage({ text: `No cows found${search ? ' for "' + search + '"' : ''}`, type: 'info' });
        }
      } else {
        setMessage({ text: result.error || 'Error fetching cows', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCows(searchTerm);
  };

  const handleEdit = (cow) => {
    setEditingCow(cow.cowid);
    setFormData({
      cowid: cow.cowid,
      breed: cow.breed,
      weight: cow.weight,
      status: cow.status,
      DOB: cow.DOB
    });
    setMessage({ text: '', type: '' });
  };

  const handleCancel = () => {
    setEditingCow(null);
    setFormData({
      cowid: '',
      breed: '',
      weight: '',
      status: '',
      DOB: ''
    });
    setMessage({ text: '', type: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/cows/update_cows.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setEditingCow(null);
        fetchCows(searchTerm);
      } else {
        setMessage({ text: result.error || 'Error updating cow', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Update Cow Information</h1>

        <div className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Cow ID or Breed..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:bg-gray-400"
            >
              <Search size={20} />
              Search
            </button>
            <button
              onClick={() => {
                setSearchTerm('');
                fetchCows();
              }}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
            >
              Show All
            </button>
          </div>
        </div>

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg border ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border-green-200' 
              : message.type === 'error'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-blue-50 text-blue-800 border-blue-200'
          }`}>
            {message.text}
          </div>
        )}

        {loading && !editingCow && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <p className="mt-2 text-gray-600">Loading cows...</p>
          </div>
        )}

        {!loading && cows.length > 0 && !editingCow && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Cow ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Breed</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Weight (kg)</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Date of Birth</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cows.map((cow, index) => (
                  <tr 
                    key={cow.cowid} 
                    className={`border-b hover:bg-gray-50 transition ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}
                  >
                    <td className="px-4 py-3 font-medium">{cow.cowid}</td>
                    <td className="px-4 py-3">{cow.breed}</td>
                    <td className="px-4 py-3">{cow.weight}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        cow.status === 'healthy' ? 'bg-green-100 text-green-800' :
                        cow.status === 'sick' ? 'bg-red-100 text-red-800' :
                        cow.status === 'pregnant' ? 'bg-purple-100 text-purple-800' :
                        cow.status === 'lactating' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {cow.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{cow.DOB}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleEdit(cow)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                      >
                        <Edit2 size={16} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-gray-600 text-sm">
              Showing {cows.length} cow{cows.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {editingCow && (
          <div className="border-2 border-green-500 rounded-lg p-6 bg-green-50">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Editing Cow: {editingCow}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-600 hover:text-gray-800 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="bg-white rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Cow ID
                  </label>
                  <input
                    type="text"
                    name="cowid"
                    value={formData.cowid}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Breed <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Weight (kg) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                    required
                    step="0.01"
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none bg-white"
                  >
                    <option value="">Select status</option>
                    <option value="healthy">Healthy</option>
                    <option value="sick">Sick</option>
                    <option value="pregnant">Pregnant</option>
                    <option value="lactating">Lactating</option>
                    <option value="dry">Dry</option>
                    <option value="normal">Normal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Date of Birth <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="DOB"
                    value={formData.DOB}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 font-medium"
                >
                  <Save size={20} />
                  {loading ? 'Updating...' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && cows.length === 0 && !editingCow && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No cows found. Try a different search or add new cows.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function UpdateBreedingRecord() {
  const [records, setRecords] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({
    breedingid: '',
    cowid: '',
    mating_date: '',
    bull_used: '',
    calving_date: ''
  });

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async (search = '') => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const url = search
        ? `http://localhost/livestockmanagement/BACKEND/breeding/update_breeding.php?search=${encodeURIComponent(search)}`
        : 'http://localhost/livestockmanagement/BACKEND/breeding/update_breeding.php';
  
      console.log('Fetching from URL:', url);
      const response = await fetch(url);
      const result = await response.json();
      console.log('Response:', result);
  
      if (result.success) {
        const recordsArray = result.breeding_records || [];
        setRecords(recordsArray);
  
        if ((result.count || 0) === 0) {
          setMessage({ text: `No breeding records found${search ? ' for "' + search + '"' : ''}`, type: 'info' });
        }
      } else {
        setMessage({ text: result.error || 'Error fetching records', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };
  

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRecords(searchTerm);
  };

  const handleEdit = (record) => {
    setEditingRecord(record.breedingid);
    setFormData({
      breedingid: record.breedingid,
      cowid: record.cowid,
      mating_date: record.mating_date,
      bull_used: record.bull_used,
      calving_date: record.calving_date
    });
    setMessage({ text: '', type: '' });
  };

  const handleCancel = () => {
    setEditingRecord(null);
    setFormData({
      breedingid: '',
      cowid: '',
      mating_date: '',
      bull_used: '',
      calving_date: ''
    });
    setMessage({ text: '', type: '' });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const response = await fetch('http://localhost/livestockmanagement/BACKEND/breeding/update_breeding.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ text: result.message, type: 'success' });
        setEditingRecord(null);
        fetchRecords(searchTerm);
      } else {
        setMessage({ text: result.error || 'Error updating breeding record', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Update Breeding Records</h1>

        <div className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Cow ID or Bull Used..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:bg-gray-400"
            >
              <Search size={20} />
              Search
            </button>
            <button
              onClick={() => {
                setSearchTerm('');
                fetchRecords();
              }}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
            >
              Show All
            </button>
          </div>
        </div>

        {message.text && (
          <div className={`p-4 mb-6 rounded-lg border ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border-green-200'
              : message.type === 'error'
              ? 'bg-red-50 text-red-800 border-red-200'
              : 'bg-blue-50 text-blue-800 border-blue-200'
          }`}>
            {message.text}
          </div>
        )}

        {loading && !editingRecord && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <p className="mt-2 text-gray-600">Loading records...</p>
          </div>
        )}

        {!loading && records.length > 0 && !editingRecord && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Breeding ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Cow ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Mating Date</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Bull Used</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Calving Date</th>
                  <th className="px-4 py-3 text-center font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record, index) => (
                  <tr 
                    key={record.breedingid} 
                    className={`border-b hover:bg-gray-50 transition ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                  >
                    <td className="px-4 py-3 font-medium">{record.breedingid}</td>
                    <td className="px-4 py-3">{record.cowid}</td>
                    <td className="px-4 py-3">{record.mating_date}</td>
                    <td className="px-4 py-3">{record.bull_used}</td>
                    <td className="px-4 py-3">{record.calving_date}</td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleEdit(record)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                      >
                        <Edit2 size={16} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-gray-600 text-sm">
              Showing {records.length} record{records.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {editingRecord && (
          <div className="border-2 border-green-500 rounded-lg p-6 bg-green-50">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Editing Record: {editingRecord}
              </h2>
              <button
                onClick={handleCancel}
                className="text-gray-600 hover:text-gray-800 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="bg-white rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">Breeding ID</label>
                  <input
                    type="text"
                    name="breedingid"
                    value={formData.breedingid}
                    disabled
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Cow ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="cowid"
                    value={formData.cowid}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Mating Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    name="mating_date"
                    value={formData.mating_date}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Bull Used <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="bull_used"
                    value={formData.bull_used}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Calving Date
                  </label>
                  <input
                    type="date"
                    name="calving_date"
                    value={formData.calving_date}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleUpdate}
                  disabled={loading}
                  className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 font-medium"
                >
                  <Save size={20} />
                  {loading ? 'Updating...' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {!loading && records.length === 0 && !editingRecord && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No breeding records found. Try a different search or add new records.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}



function ViewCow() {
  const [cows, setCows] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchCows();
  }, []);

  const fetchCows = async (search = '') => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const url = search 
        ? `http://localhost/livestockmanagement/BACKEND/cows/update_cows.php?search=${encodeURIComponent(search)}`
        : 'http://localhost/livestockmanagement/BACKEND/cows/update_cows.php';
      
      const response = await fetch(url);
      const result = await response.json();
      console.log('Response:', result);

      if (result.success) {
        setCows(result.cows);
        if (result.count === 0) {
          setMessage({ text: `No cows found${search ? ' for "' + search + '"' : ''}`, type: 'info' });
        }
      } else {
        setMessage({ text: result.error || 'Error fetching cows', type: 'error' });
      }
    } catch (error) {
      setMessage({ text: 'Network error. Please check your connection.', type: 'error' });
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCows(searchTerm);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">View Cow Information</h1>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by Cow ID or Breed..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:bg-gray-400"
            >
              <Search size={20} />
              Search
            </button>
            <button
              onClick={() => {
                setSearchTerm('');
                fetchCows();
              }}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
            >
              Show All
            </button>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div
            className={`p-4 mb-6 rounded-lg border ${
              message.type === 'success'
                ? 'bg-green-50 text-green-800 border-green-200'
                : message.type === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : 'bg-blue-50 text-blue-800 border-blue-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <p className="mt-2 text-gray-600">Loading cows...</p>
          </div>
        )}

        {/* Cow Table */}
        {!loading && cows.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-300">
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Cow ID</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Breed</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Weight (kg)</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                  <th className="px-4 py-3 text-left font-semibold text-gray-700">Date of Birth</th>
                </tr>
              </thead>
              <tbody>
                {cows.map((cow, index) => (
                  <tr
                    key={cow.cowid}
                    className={`border-b hover:bg-gray-50 transition ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}
                  >
                    <td className="px-4 py-3 font-medium">{cow.cowid}</td>
                    <td className="px-4 py-3">{cow.breed}</td>
                    <td className="px-4 py-3">{cow.weight}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          cow.status === 'healthy'
                            ? 'bg-green-100 text-green-800'
                            : cow.status === 'sick'
                            ? 'bg-red-100 text-red-800'
                            : cow.status === 'pregnant'
                            ? 'bg-purple-100 text-purple-800'
                            : cow.status === 'lactating'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {cow.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{cow.DOB}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 text-gray-600 text-sm">
              Showing {cows.length} cow{cows.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* No Results */}
        {!loading && cows.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No cows found. Try a different search.</p>
          </div>
        )}
      </div>
    </div>
  );
}


export default function LivestockManagementSystem() {
  const [currentPage, setCurrentPage] = useState('home');
  const [activeDropdown, setActiveDropdown] = useState(null);

  const menuItems = [
    {
      id: 'insert',
      label: 'Insert',
      options: [
        { id: 'add-cow', label: 'Add New Cow' },
        { id: 'add-health', label: 'Add Health Record' },
        { id: 'add-breeding', label: 'Add Breeding Record' },
        { id: 'add-expense', label: 'Add Expense Record' },
        { id: 'add-feeding', label: 'Add Feeding Record' },
        { id: 'add-worker', label: 'Add New Worker' }
      ]
    },
    {
      id: 'update',
      label: 'Update',
      options: [
        { id: 'update-cow', label: 'Update Cow' },
        { id: 'update-health', label: 'Update Health Record' },
        { id: 'update-breeding', label: 'Update Breeding Record' },
        { id: 'update-expense', label: 'Update Expense Record' },
        { id: 'update-feeding', label: 'Update Feeding Record' },
        { id: 'update-worker', label: 'Update Worker' }
      ]
    },
    {
      id: 'delete',
      label: 'Delete',
      options: [
        { id: 'delete-cow', label: 'Delete Cow' },
        { id: 'delete-health', label: 'Delete Health Record' },
        { id: 'delete-breeding', label: 'Delete Breeding Record' },
        { id: 'delete-expense', label: 'Delete Expense Record' },
        { id: 'delete-feeding', label: 'Delete Feeding Record' },
        { id: 'delete-worker', label: 'Delete Worker' }
      ]
    },
    {
      id: 'view',
      label: 'View',
      options: [
        { id: 'view-cows', label: 'View All Cows' },
        { id: 'view-health', label: 'View Health Records' },
        { id: 'view-breeding', label: 'View Breeding Records' },
        { id: 'view-expenses', label: 'View Expense Records' },
        { id: 'view-feeding', label: 'View Feeding Records' },
        { id: 'view-workers', label: 'View All Workers' }
      ]
    },
    
    {
      id: 'report',
      label: 'Report',
      options: [
        {id:'view-report',label:'View Report'}
      ]
    },

    {
      id: 'dashboard',
      label: 'Dashboard',
      options: []
    }
  ];

  const handleOptionClick = (optionId) => {
    setCurrentPage(optionId);
    setActiveDropdown(null);
  };

  const toggleDropdown = (menuId) => {
    if (menuId === 'dashboard') {
      setCurrentPage('home');
      setActiveDropdown(null);
    } else {
      setActiveDropdown(activeDropdown === menuId ? null : menuId);
    }
  };

  const renderContent = () => {
    if (currentPage === 'home') {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Welcome to Livestock Management System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl">
            Manage your farm efficiently with our comprehensive livestock tracking and management tools.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 max-w-4xl">
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <Heart className="mx-auto mb-4 text-green-600" size={48} />
              <h3 className="text-xl font-semibold mb-2">Track Livestock</h3>
              <p className="text-gray-600">Monitor and manage your cattle with ease</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <Activity className="mx-auto mb-4 text-green-600" size={48} />
              <h3 className="text-xl font-semibold mb-2">Health Records</h3>
              <p className="text-gray-600">Keep detailed health and breeding records</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
              <Users className="mx-auto mb-4 text-green-600" size={48} />
              <h3 className="text-xl font-semibold mb-2">Staff Management</h3>
              <p className="text-gray-600">Manage workers and track expenses</p>
            </div>
          </div>
        </div>
      );
    }
  
    switch(currentPage) {
      case 'add-cow':
        return <AddCow />;
      
      case 'update-cow':
        return <UpdateCow />;

      case 'add-health':
        return <AddHealth />;

      case 'add-breeding':
        return <AddBreedingRecord />;

      case 'add-expense':
        return <AddExpenseRecord />;


      case 'add-feeding':
        return <AddFeedingRecord />;

      case 'add-worker':
        return <AddWorkerRecord />;

      case 'view-cows':
         return <ViewCow />;
      
      case 'update-breeding':
        return <UpdateBreedingRecord />;

      case 'view-report':
        return <HealthReport />;


      
      default:
        return (
          <div className="max-w-4xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-md p-8">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                {currentPage.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
              </h2>
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
                <p className="text-blue-700">
                  This page is under construction.
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-green-700 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => setCurrentPage('home')}
              className="flex items-center space-x-2 hover:bg-green-600 px-3 py-2 rounded transition"
            >
              <Home size={24} />
              <span className="font-bold text-lg">Livestock MS</span>
            </button>

            <div className="flex space-x-1">
              {menuItems.map((menu) => (
                <div key={menu.id} className="relative">
                  <button
                    onClick={() => toggleDropdown(menu.id)}
                    className={`flex items-center space-x-1 px-4 py-2 hover:bg-green-600 rounded transition ${
                      menu.id === 'dashboard' ? 'bg-green-800' : ''
                    }`}
                  >
                    <span className="font-medium">{menu.label}</span>
                    {menu.options.length > 0 && (
                      <ChevronDown 
                        size={16} 
                        className={`transform transition-transform ${
                          activeDropdown === menu.id ? 'rotate-180' : ''
                        }`}
                      />
                    )}
                  </button>

                  {activeDropdown === menu.id && menu.options.length > 0 && (
                    <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-md shadow-lg z-50 border border-gray-200">
                      {menu.options.map((option) => (
                        <button
                          key={option.id}
                          onClick={() => handleOptionClick(option.id)}
                          className="block w-full text-left px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-700 transition first:rounded-t-md last:rounded-b-md"
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </nav>

      <main className="py-8">
        {renderContent()}
      </main>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p>&copy; 2025 Livestock Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}