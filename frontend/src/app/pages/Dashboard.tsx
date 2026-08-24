import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import {
  BookOpen,
  Package,
  Heart,
  TrendingUp,
  DollarSign,
  Users,
  Clock,
  Star,
  ArrowLeft,
  Eye,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ordersAPI } from '../lib/api';
import { courses, products } from '../data/mockData';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { enrolledCourses, wishlist, cart } = useApp();
  const [myOrders, setMyOrders] = useState<any[]>([]);

  const enrolledCoursesList = courses.filter((c) => enrolledCourses.includes(c.id));
  const wishlistItems = [...courses, ...products].filter((item) => wishlist.includes(item.id));

  useEffect(() => {
    if (user && user.role !== 'admin') {
      ordersAPI.getMyOrders()
        .then((data) => setMyOrders(data.orders || []))
        .catch(() => {/* silently fail */});
    }
  }, [user]);

  // Artist stats – mock (replace with real API when backend earnings endpoint is added)
  const artistStats = {
    totalEarnings: 45230,
    activeOrders: 8,
    completedOrders: 52,
    avgRating: 4.8,
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-[1440px] mx-auto px-6">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back, {user?.name}!</p>
          </div>
          <Badge variant="secondary" className="text-sm py-2 px-4 capitalize">
            {user?.role}
          </Badge>
        </div>

        {/* User Dashboard (role: user) */}
        {user?.role === 'user' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    Enrolled Courses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{enrolledCourses.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{myOrders.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{wishlist.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Cart Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{cart.length}</div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="courses">
              <TabsList>
                <TabsTrigger value="courses">My Courses</TabsTrigger>
                <TabsTrigger value="orders">My Orders</TabsTrigger>
                <TabsTrigger value="wishlist">Wishlist</TabsTrigger>
              </TabsList>

              <TabsContent value="courses" className="mt-6">
                {enrolledCoursesList.length === 0 ? (
                  <Card className="p-8 text-center">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">You haven't enrolled in any courses yet.</p>
                    <Button onClick={() => navigate('/courses')}>Browse Courses</Button>
                  </Card>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {enrolledCoursesList.map((course: any) => (
                      <Card key={course.id} className="overflow-hidden">
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <img src={course.image} alt={course.title} className="w-20 h-20 object-cover rounded-lg" />
                            <div className="flex-1">
                              <h3 className="font-semibold mb-1 line-clamp-1">{course.title}</h3>
                              <p className="text-sm text-muted-foreground mb-2">{course.instructor}</p>
                              <Progress value={Math.floor(Math.random() * 60) + 20} className="h-2 mb-1" />
                              <p className="text-xs text-muted-foreground">In progress</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="orders" className="mt-6">
                {myOrders.length === 0 ? (
                  <Card className="p-8 text-center">
                    <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
                    <Button onClick={() => navigate('/store')}>Browse Store</Button>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {myOrders.map((order: any) => (
                      <Card key={order._id}>
                        <CardContent className="p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <p className="font-semibold">Order #{order._id?.slice(-8)}</p>
                              <p className="text-sm text-muted-foreground">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold">₹{order.totalAmount?.toLocaleString()}</p>
                              <Badge variant="secondary" className="capitalize">{order.status}</Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="wishlist" className="mt-6">
                {wishlistItems.length === 0 ? (
                  <Card className="p-8 text-center">
                    <Heart className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                    <p className="text-muted-foreground">Your wishlist is empty.</p>
                  </Card>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishlistItems.map((item: any) => (
                      <Card key={item.id}>
                        <CardContent className="p-4">
                          <img src={item.image} alt={item.title} className="w-full h-32 object-cover rounded-lg mb-3" />
                          <h3 className="font-semibold line-clamp-1">{item.title}</h3>
                          <p className="text-primary font-bold mt-1">₹{item.price?.toLocaleString()}</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Artist Dashboard */}
        {user?.role === 'artist' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Total Earnings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">₹{artistStats.totalEarnings.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Active Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{artistStats.activeOrders}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    Completed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{artistStats.completedOrders}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Star className="w-4 h-4" />
                    Avg Rating
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{artistStats.avgRating}</div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Button onClick={() => navigate('/community')}>Upload Artwork</Button>
                <Button variant="outline" onClick={() => navigate('/store')}>Manage Products</Button>
                <Button variant="outline" onClick={() => navigate('/courses')}>My Courses</Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Admin redirect */}
        {user?.role === 'admin' && (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">You are logged in as admin.</p>
            <Button onClick={() => navigate('/admin')}>Go to Admin Panel</Button>
          </Card>
        )}
      </div>
    </div>
  );
}
