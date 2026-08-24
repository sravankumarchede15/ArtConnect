import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Palette, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-primary/10 via-accent/10 to-background relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -right-1/2 w-96 h-96 bg-primary/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/2 -left-1/2 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="bg-primary rounded-2xl p-3">
              <Palette className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ArtConnect
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join a vibrant community of artists. Learn, create, share, and earn from your passion.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <Card className="border-2 hover:border-primary/50 transition-all cursor-pointer group hover:shadow-xl" onClick={() => navigate('/login')}>
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Palette className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl">Sign In</CardTitle>
              <CardDescription>Welcome back! Continue your creative journey</CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" className="w-full" onClick={(e) => { e.stopPropagation(); navigate('/login'); }}>
                Sign In to Your Account
              </Button>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-accent/50 transition-all cursor-pointer group hover:shadow-xl" onClick={() => navigate('/register')}>
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                <Palette className="w-8 h-8 text-accent" />
              </div>
              <CardTitle className="text-2xl">Create Account</CardTitle>
              <CardDescription>Start your artistic journey with us today</CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" variant="outline" className="w-full border-accent/50 hover:bg-accent hover:text-accent-foreground" onClick={(e) => { e.stopPropagation(); navigate('/register'); }}>
                Create New Account
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="mt-16 grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {[
            { title: 'Learn', desc: 'Expert-led courses', icon: '🎨' },
            { title: 'Shop', desc: 'Art supplies & tools', icon: '🛍️' },
            { title: 'Connect', desc: 'Artist community', icon: '🤝' },
            { title: 'Earn', desc: 'Sell your services', icon: '💰' },
          ].map((feature, i) => (
            <div key={i} className="text-center p-4 rounded-2xl bg-card hover:shadow-md transition-shadow">
              <div className="text-3xl mb-2">{feature.icon}</div>
              <h3 className="font-semibold mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
