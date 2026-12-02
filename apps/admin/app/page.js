'use client';

import { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import SidebarLayout from '@/components/layout/SidebarLayout';
import HeadingOne from '@/components/typography/HeadingOne';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

const Dashboard = () => {
  const [orderStats, setOrderStats] = useState(null);
  const [productStats, setProductStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch Order Statistics
        const orderResponse = await fetch('/api/stats/orders');
        const orderData = await orderResponse.json();

        // Fetch Product Statistics
        const productResponse = await fetch('/api/stats/products');
        const productData = await productResponse.json();

        if (orderResponse.ok && productResponse.ok) {
          setOrderStats(orderData.stats);
          setProductStats(productData.stats);
        } else {
          setError(
            orderData.message ||
              productData.message ||
              'Failed to fetch statistics.'
          );
        }
      } catch (err) {
        setError('An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading)
    return (
      <SidebarLayout>
        <p>Loading statistics...</p>
      </SidebarLayout>
    );
  if (error)
    return (
      <SidebarLayout>
        <p className="text-red-500">{error}</p>
      </SidebarLayout>
    );

  // Prepare data for charts
  const orderStatusData = {
    labels: Object.keys(orderStats.orderStatusCounts),
    datasets: [
      {
        label: 'Orders by Status',
        data: Object.values(orderStats.orderStatusCounts),
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4CAF50'],
      },
    ],
  };

  const revenueByCategoryData = {
    labels: Object.keys(orderStats.revenueByCategory),
    datasets: [
      {
        label: 'Revenue by Category',
        data: Object.values(orderStats.revenueByCategory),
        backgroundColor: ['#4CAF50', '#2196F3', '#FFC107'],
      },
    ],
  };

  const categoryProductData = {
    labels: Object.keys(productStats.categoryCounts),
    datasets: [
      {
        label: 'Products by Category',
        data: Object.values(productStats.categoryCounts),
        backgroundColor: [
          '#FF7043',
          '#AB47BC',
          '#42A5F5',
          '#26A69A',
          '#66BB6A',
          '#FFA726',
          '#8D6E63',
        ],
      },
    ],
  };

  const subcategoryProductData = {
    labels: Object.keys(productStats.subcategoryCounts),
    datasets: [
      {
        label: 'Products by Subcategory',
        data: Object.values(productStats.subcategoryCounts),
        backgroundColor: ['#E57373', '#81C784', '#64B5F6'],
      },
    ],
  };

  return (
    <SidebarLayout>
      <div className="container mx-auto p-6">
        <HeadingOne>Dashboard</HeadingOne>

        <div className="grid grid-cols-5 my-6">
          <h2 className="text-xl font-semibold px-2 py-3 bg-green-100">
            Actual Revenue: <br />${orderStats.actualRevenue.toFixed(2)}
          </h2>
          <h2 className="text-xl font-semibold px-2 py-3 bg-yellow-100">
            Pending Revenue: <br />${orderStats.pendingRevenue.toFixed(2)}
          </h2>
          <h2 className="text-xl font-semibold px-2 py-3 bg-red-100">
            Lost Revenue: <br />${orderStats.lostRevenue.toFixed(2)}
          </h2>
          <h2 className="text-xl font-semibold px-2 py-3 bg-gray-100">
            Total Orders:
            <br /> {orderStats.totalOrders}
          </h2>
          <h2 className="text-xl font-semibold px-2 py-3 bg-orange-100">
            Total Products: <br />
            {productStats.totalProducts}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Products Section */}
          <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-4">Products by Category</h3>
            <Bar data={categoryProductData} />
          </div>
          <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-4">
              Products by Subcategory
            </h3>
            <Bar data={subcategoryProductData} />
          </div>

          {/* Orders Section */}
          <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-4">Orders by Status</h3>
            <Pie data={orderStatusData} />
          </div>
          <div className="bg-white p-4 rounded shadow">
            <h3 className="text-lg font-semibold mb-4">Revenue by Category</h3>
            <Bar data={revenueByCategoryData} />
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
};

export default Dashboard;
