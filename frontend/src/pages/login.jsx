import React from 'react';
import Head from 'next/head';
import LoginForm from '../components/LoginForm';
import Layout from '../components/Layout';

export default function Login() {
  return (
    <>
      <Head>
        <title>Login - Plastic Collection & Reward Ecosystem</title>
      </Head>
      <Layout>
        <div className="py-12">
          <LoginForm />
        </div>
      </Layout>
    </>
  );
}
