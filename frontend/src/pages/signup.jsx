import React from 'react';
import Head from 'next/head';
import SignupForm from '../components/SignupForm';
import Layout from '../components/Layout';

export default function Signup() {
  return (
    <>
      <Head>
        <title>Sign Up - Plastic Collection & Reward Ecosystem</title>
      </Head>
      <Layout>
        <div className="py-12">
          <SignupForm />
        </div>
      </Layout>
    </>
  );
}
