import React from 'react';
import Layout from '../components/Layout';

export default function NGODashboard() {
  const campaigns = [
    { name: 'City Cleanup Drive', progress: 65, goal: '500 kg', status: 'Active' },
    { name: 'Beach Restoration', progress: 40, goal: '200 kg', status: 'Active' },
    { name: 'School Awareness', progress: 100, goal: '50 kg', status: 'Completed' },
  ];

  return (
    <Layout>
      <div className="space-y-12 animate-fade-in pb-20">
        <div className="space-y-4">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">NGO Dashboard</h1>
          <p className="text-gray-500 text-lg">Partner with community members to scale your environmental impact.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100">
              <h3 className="text-xl font-black text-gray-900 mb-8">Active Campaigns</h3>
              <div className="space-y-8">
                {campaigns.map((camp) => (
                  <div key={camp.name} className="space-y-4">
                    <div className="flex justify-between items-end">
                      <div>
                        <h4 className="font-bold text-gray-800">{camp.name}</h4>
                        <p className="text-xs text-gray-400 font-medium">Goal: {camp.goal}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${camp.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'}`}>
                        {camp.status}
                      </span>
                    </div>
                    <div className="h-3 w-full bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${camp.status === 'Completed' ? 'bg-emerald-500' : 'bg-blue-500'}`} 
                        style={{ width: `${camp.progress}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <button className="w-full py-6 bg-emerald-50 text-emerald-600 rounded-[2rem] border-2 border-dashed border-emerald-200 font-black text-lg hover:bg-emerald-100 transition-all flex items-center justify-center space-x-3">
               <span>Create New Campaign</span>
               <span className="text-2xl">📢</span>
            </button>
          </div>

          <div className="space-y-10">
            <div className="bg-emerald-500 rounded-[2.5rem] p-8 text-white shadow-xl shadow-emerald-200">
               <p className="text-emerald-100 font-bold text-sm mb-2 uppercase tracking-widest">Total Impact</p>
               <h3 className="text-5xl font-black mb-6">1,240 <span className="text-2xl opacity-70">kg</span></h3>
               <p className="text-emerald-100 text-sm leading-relaxed font-medium">
                  Your NGO has successfully diverted 1.2 metric tons of plastic from landfills through community collection.
               </p>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
               <h4 className="font-black text-gray-900 mb-6 flex items-center space-x-2">
                  <span>Top Contributors</span>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">THIS WEEK</span>
               </h4>
               <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center space-x-4">
                       <div className="h-10 w-10 bg-gray-50 rounded-xl flex items-center justify-center font-bold text-gray-400">#0{i}</div>
                       <div>
                          <p className="text-sm font-bold text-gray-800">User_{i}45</p>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">24.5 kg donated</p>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
