import React from 'react';
import { Users, Briefcase, TrendingUp, Award } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const stats = [
    { name: 'Total Students', value: '1,240', icon: Users, change: '+12%', changeType: 'positive' },
    { name: 'Companies Visiting', value: '85', icon: Briefcase, change: '+4.5%', changeType: 'positive' },
    { name: 'Placement Rate', value: '92%', icon: TrendingUp, change: '+2.1%', changeType: 'positive' },
    { name: 'Highest Package', value: '$120k', icon: Award, change: '+$10k', changeType: 'positive' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm">
          Generate Report (AI)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className="h-12 w-12 bg-indigo-50 rounded-full flex items-center justify-center">
                <stat.icon className="h-6 w-6 text-indigo-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <span className="text-green-600 font-medium">{stat.change}</span>
              <span className="text-gray-500 ml-2">from last year</span>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Placement Activity</h2>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                  S
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Student {i} placed at Tech Corp</p>
                  <p className="text-xs text-gray-500">Software Engineer Role • 2 hours ago</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                Offer Accepted
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};