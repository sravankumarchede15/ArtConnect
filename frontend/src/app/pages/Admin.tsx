import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import {
  Users,
  BookOpen,
  ShoppingCart,
  Image,
  Trophy,
  Briefcase,
  Settings,
  ArrowLeft,
  TrendingUp,
  DollarSign,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { competitions } from '../data/mockData';
import { usersAPI, coursesAPI, productsAPI, artworksAPI, API_URL } from '../lib/api';

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Database lists
  const [usersList, setUsersList] = useState<any[]>([]);
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [artworksList, setArtworksList] = useState<any[]>([]);

  // Statistics
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    totalStoreItems: 0,
    totalArtworks: 0,
    totalCompetitions: competitions.length,
    totalHireRequests: 3,
    monthlyRevenue: 0,
    activeUsers: 0,
  });

  // Dialog/modal states (controlled)
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);

  // Form states
  const [newUser, setNewUser] = useState({ name: '', email: '', password: 'Password@123', role: 'student' });
  const [newCourse, setNewCourse] = useState({ title: '', description: '', category: 'painting', price: '999', freeTrial: false });
  const [newProduct, setNewProduct] = useState({ name: '', description: '', category: 'brushes', price: '499', stock: '100' });

  const loadData = async () => {
    try {
      setLoading(true);
      const statsData = await usersAPI.adminStats();
      setStats({
        totalUsers: statsData.totalUsers || 0,
        totalCourses: statsData.totalCourses || 0,
        totalStoreItems: statsData.totalProducts || 0,
        totalArtworks: statsData.totalArtworks || 0,
        totalCompetitions: competitions.length,
        totalHireRequests: 3,
        monthlyRevenue: statsData.totalRevenue || 0,
        activeUsers: statsData.totalUsers || 0,
      });

      const usersData = await usersAPI.getAll();
      setUsersList(usersData.users || []);

      const coursesData = await coursesAPI.getAll();
      setCoursesList(coursesData.courses || []);

      const productsData = await productsAPI.getAll();
      setProductsList(productsData.products || []);

      const artworksData = await artworksAPI.getAll();
      setArtworksList(artworksData.artworks || []);
    } catch (err: any) {
      console.error('Failed to fetch admin stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddUserSubmit = async () => {
    if (!newUser.name || !newUser.email) {
      toast.error('Please fill in Name and Email');
      return;
    }
    try {
      const dbRole = newUser.role === 'artist' ? 'artist' : 'user';
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          role: dbRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      toast.success('User created successfully');
      setNewUser({ name: '', email: '', password: 'Password@123', role: 'student' });
      setUserDialogOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create user');
    }
  };

  const handleAddCourseSubmit = async () => {
    if (!newCourse.title || !newCourse.description) {
      toast.error('Please fill in Title and Description');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('title', newCourse.title);
      formData.append('description', newCourse.description);
      formData.append('category', newCourse.category);
      formData.append('price', newCourse.price);
      formData.append('isFree', String(newCourse.freeTrial));
      formData.append('level', 'Beginner');
      formData.append('duration', '10 hours');

      await coursesAPI.create(formData);
      toast.success('Course created successfully');
      setNewCourse({ title: '', description: '', category: 'painting', price: '999', freeTrial: false });
      setCourseDialogOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create course');
    }
  };

  const handleAddProductSubmit = async () => {
    if (!newProduct.name || !newProduct.description || !newProduct.price) {
      toast.error('Please fill in Name, Description, and Price');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('name', newProduct.name);
      formData.append('description', newProduct.description);
      formData.append('category', newProduct.category);
      formData.append('price', newProduct.price);
      formData.append('stock', newProduct.stock);

      await productsAPI.create(formData);
      toast.success('Product created successfully');
      setNewProduct({ name: '', description: '', category: 'brushes', price: '499', stock: '100' });
      setProductDialogOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create product');
    }
  };

  const handleDeleteUser = async (userId: string, userName: string) => {
    try {
      await usersAPI.delete(userId);
      toast.success(`User "${userName}" has been deleted`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete user');
    }
  };

  const handleToggleUserStatus = async (userId: string, userName: string, currentStatus: string) => {
    try {
      if (currentStatus === 'active') {
        await usersAPI.deactivate(userId);
        toast.success(`User "${userName}" has been suspended`);
      } else {
        await usersAPI.activate(userId);
        toast.success(`User "${userName}" has been activated`);
      }
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update user status');
    }
  };

  const handleDeleteCourse = async (courseId: string, courseTitle: string) => {
    try {
      await coursesAPI.delete(courseId);
      toast.success(`Course "${courseTitle}" has been deleted`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete course');
    }
  };

  const handleToggleCourseStatus = (courseId: string) => {
    toast.success('Course status updated');
  };

  const handleDeleteStoreItem = async (itemId: string, itemTitle: string) => {
    try {
      await productsAPI.delete(itemId);
      toast.success(`Item "${itemTitle}" has been deleted`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete item');
    }
  };

  const handleDeleteArtwork = async (artworkId: string, artworkTitle: string) => {
    try {
      await artworksAPI.delete(artworkId);
      toast.success(`Artwork "${artworkTitle}" has been removed`);
      loadData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete artwork');
    }
  };

  const handleDeleteCompetition = (compId: string, compTitle: string) => {
    toast.success(`Competition "${compTitle}" has been deleted`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary/80 py-8 px-6 shadow-lg">
        <div className="max-w-[1600px] mx-auto">
          <Button variant="ghost" onClick={() => navigate('/home')} className="mb-4 text-white hover:bg-white/20">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2 text-white">Admin Dashboard</h1>
              <p className="text-lg text-white/90">
                Manage all aspects of ArtConnect platform
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="secondary" className="gap-2">
                <Download className="w-4 h-4" />
                Export Data
              </Button>
              <Button variant="secondary" className="gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-4xl grid-cols-7 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="courses">Courses</TabsTrigger>
            <TabsTrigger value="store">Store</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
            <TabsTrigger value="competitions">Competitions</TabsTrigger>
            <TabsTrigger value="hire">Hire Requests</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 12%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <TrendingUp className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.activeUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 8%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">₹{(stats.monthlyRevenue / 100000).toFixed(1)}L</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 23%</span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalCourses}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 5</span> new this month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Store Items</CardTitle>
                  <ShoppingCart className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalStoreItems}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 34</span> new this month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Community Artworks</CardTitle>
                  <Image className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalArtworks.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 156</span> new this month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Active Competitions</CardTitle>
                  <Trophy className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalCompetitions}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 3</span> new this month
                  </p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium">Hire Requests</CardTitle>
                  <Briefcase className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stats.totalHireRequests}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-600 font-medium">↑ 27</span> new this month
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest actions on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { action: 'New user registered', user: 'Priya Sharma', time: '5 minutes ago', type: 'user' },
                    { action: 'Course published', user: 'Admin', time: '1 hour ago', type: 'course' },
                    { action: 'Artwork uploaded', user: 'Rahul Verma', time: '2 hours ago', type: 'artwork' },
                    { action: 'Competition created', user: 'Admin', time: '3 hours ago', type: 'competition' },
                    { action: 'Store item added', user: 'Admin', time: '5 hours ago', type: 'store' },
                  ].map((activity, i) => (
                    <div key={i} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <div className="flex-1">
                        <p className="font-medium">{activity.action}</p>
                        <p className="text-sm text-muted-foreground">by {activity.user}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">{activity.time}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Manage all registered users</CardDescription>
                  </div>
                  <div className="flex gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users..."
                        className="pl-10 w-64"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <Button variant="outline" className="gap-2">
                      <Filter className="w-4 h-4" />
                      Filter
                    </Button>
                    <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="gap-2">
                          <Plus className="w-4 h-4" />
                          Add User
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New User</DialogTitle>
                          <DialogDescription>Create a new user account</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Name</Label>
                            <Input
                              placeholder="Full name"
                              value={newUser.name}
                              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Email</Label>
                            <Input
                              type="email"
                              placeholder="email@example.com"
                              value={newUser.email}
                              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Role</Label>
                            <Select
                              value={newUser.role}
                              onValueChange={(val) => setNewUser({ ...newUser, role: val })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="student">Student</SelectItem>
                                <SelectItem value="artist">Artist</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setUserDialogOpen(false)}>Cancel</Button>
                          <Button onClick={handleAddUserSubmit}>Create User</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(usersList || [])
                    .filter(u =>
                      !searchQuery ||
                      (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                      (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((user) => {
                      const statusStr = user.isActive !== false ? 'active' : 'suspended';
                      return (
                        <div key={user._id} className="flex items-center gap-4 p-4 rounded-lg border hover:shadow-md transition-all">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={user.avatar} />
                            <AvatarFallback>{(user.name || 'U')[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold">{user.name}</h4>
                              <Badge variant={user.isActive !== false ? 'default' : 'destructive'}>
                                {statusStr}
                              </Badge>
                              <Badge variant="secondary">{user.role}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            <div className="flex gap-4 mt-1 text-xs text-muted-foreground">
                              <span>Joined: {new Date(user.createdAt || Date.now()).toLocaleDateString('en-IN')}</span>
                              {user.role === 'artist' ? (
                                <span>Courses: {coursesList.filter(c => (c.instructor?._id || c.instructor) === user._id).length}</span>
                              ) : (
                                <span>Role: User</span>
                              )}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => navigate(`/profile/${user._id}`)}>
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleToggleUserStatus(user._id, user.name, statusStr)}
                            >
                              {user.isActive !== false ? (
                                <XCircle className="w-4 h-4 text-red-500" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4 text-green-500" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteUser(user._id, user.name)}
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Course Management</CardTitle>
                    <CardDescription>Manage all courses on the platform</CardDescription>
                  </div>
                  <Dialog open={courseDialogOpen} onOpenChange={setCourseDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Add Course
                      </Button>
                    </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Create New Course</DialogTitle>
                          <DialogDescription>Add a new course to the platform</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Course Title</Label>
                            <Input
                              placeholder="e.g., Watercolor Fundamentals"
                              value={newCourse.title}
                              onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                              placeholder="Course description..."
                              rows={3}
                              value={newCourse.description}
                              onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label>Category</Label>
                              <Select
                                value={newCourse.category}
                                onValueChange={(val) => setNewCourse({ ...newCourse, category: val })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="painting">Painting</SelectItem>
                                  <SelectItem value="drawing">Drawing</SelectItem>
                                  <SelectItem value="digital">Digital Art</SelectItem>
                                  <SelectItem value="sculpture">Sculpture</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Price (₹)</Label>
                              <Input
                                type="number"
                                placeholder="999"
                                value={newCourse.price}
                                onChange={(e) => setNewCourse({ ...newCourse, price: e.target.value })}
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch
                              id="free-trial"
                              checked={newCourse.freeTrial}
                              onCheckedChange={(checked) => setNewCourse({ ...newCourse, freeTrial: checked })}
                            />
                            <Label htmlFor="free-trial">Enable free trial</Label>
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => setCourseDialogOpen(false)}>Cancel</Button>
                          <Button onClick={handleAddCourseSubmit}>Create Course</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(coursesList || []).map((course) => (
                    <Card key={course._id} className="group hover:shadow-xl transition-all">
                      <CardHeader className="p-0">
                        <div className="relative overflow-hidden rounded-t-xl">
                          <img
                            src={course.thumbnail || course.image || 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&q=80'}
                            alt={course.title}
                            className="w-full h-40 object-cover group-hover:scale-110 transition-transform"
                          />
                          <Badge className="absolute top-2 right-2">{course.category}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2 line-clamp-2">{course.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          by {course.instructor && typeof course.instructor === 'object' ? course.instructor.name : 'Artist Instructor'}
                        </p>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-lg font-bold text-primary">₹{course.price}</span>
                          <span className="text-sm text-muted-foreground">{(course.enrolledUsers || []).length} students</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1" onClick={() => navigate(`/courses/${course._id}`)}>
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteCourse(course._id, course.title)}
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Store Tab */}
          <TabsContent value="store">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Store Management</CardTitle>
                    <CardDescription>Manage store items and inventory</CardDescription>
                  </div>
                  <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Add Item
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Store Item</DialogTitle>
                        <DialogDescription>Add a new product to the store</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>Product Name</Label>
                          <Input
                            placeholder="e.g., Watercolor Set"
                            value={newProduct.name}
                            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea
                            placeholder="Product description..."
                            rows={3}
                            value={newProduct.description}
                            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Category</Label>
                            <Select
                              value={newProduct.category}
                              onValueChange={(val) => setNewProduct({ ...newProduct, category: val })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="brushes">Brushes</SelectItem>
                                <SelectItem value="paints">Paints</SelectItem>
                                <SelectItem value="canvas">Canvas</SelectItem>
                                <SelectItem value="tools">Tools</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Price (₹)</Label>
                            <Input
                              type="number"
                              placeholder="499"
                              value={newProduct.price}
                              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Stock Quantity</Label>
                          <Input
                            type="number"
                            placeholder="100"
                            value={newProduct.stock}
                            onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setProductDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleAddProductSubmit}>Add Item</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(productsList || []).map((item) => (
                    <Card key={item._id} className="group hover:shadow-xl transition-all">
                      <CardHeader className="p-0">
                        <div className="relative overflow-hidden rounded-t-xl">
                          <img
                            src={item.images?.[0] || item.image || 'https://images.unsplash.com/photo-1615991662167-e8fb7450e050?w=800&q=80'}
                            alt={item.name}
                            className="w-full h-40 object-cover group-hover:scale-110 transition-transform"
                          />
                          <Badge className="absolute top-2 right-2">{item.category}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2 line-clamp-2">{item.name}</h3>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-lg font-bold text-primary">₹{item.price}</span>
                          <span className="text-sm text-muted-foreground">★ {item.rating || 0}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteStoreItem(item._id, item.name)}
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Community Management</CardTitle>
                    <CardDescription>Moderate artworks and community posts</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                      <Filter className="w-4 h-4" />
                      Filter
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {(artworksList || []).map((artwork) => (
                    <Card key={artwork._id} className="group hover:shadow-xl transition-all">
                      <CardHeader className="p-0">
                        <div className="relative overflow-hidden rounded-t-xl">
                          <img
                            src={artwork.imageUrl || artwork.image}
                            alt={artwork.title}
                            className="w-full h-40 object-cover group-hover:scale-110 transition-transform"
                          />
                        </div>
                      </CardHeader>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-1">{artwork.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          by {artwork.artist && typeof artwork.artist === 'object' ? artwork.artist.name : 'Unknown Artist'}
                        </p>
                        <div className="flex items-center gap-4 mb-3 text-sm">
                          <span>{(artwork.likes || []).length} likes</span>
                          <span>{(artwork.comments || []).length} comments</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" className="flex-1">
                            <Eye className="w-3 h-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteArtwork(artwork._id, artwork.title)}
                          >
                            <Trash2 className="w-3 h-3 text-red-500" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Competitions Tab */}
          <TabsContent value="competitions">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Competition Management</CardTitle>
                    <CardDescription>Manage competitions and events</CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="gap-2">
                        <Plus className="w-4 h-4" />
                        Create Competition
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Create New Competition</DialogTitle>
                        <DialogDescription>Launch a new art competition</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label>Competition Title</Label>
                          <Input placeholder="e.g., Spring Art Challenge" />
                        </div>
                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Textarea placeholder="Competition details..." rows={3} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Prize Pool</Label>
                            <Input placeholder="₹50,000" />
                          </div>
                          <div className="space-y-2">
                            <Label>Category</Label>
                            <Select>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="painting">Painting</SelectItem>
                                <SelectItem value="digital">Digital Art</SelectItem>
                                <SelectItem value="mixed">Mixed Media</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Registration Deadline</Label>
                            <Input type="date" />
                          </div>
                          <div className="space-y-2">
                            <Label>Submission Deadline</Label>
                            <Input type="date" />
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline">Cancel</Button>
                        <Button onClick={() => toast.success('Competition created successfully')}>Create</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {competitions.map((comp) => (
                    <Card key={comp.id} className="hover:shadow-lg transition-all">
                      <div className="grid md:grid-cols-4 gap-4">
                        <div className="relative overflow-hidden rounded-l-xl">
                          <img
                            src={comp.image}
                            alt={comp.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="md:col-span-3 p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-bold text-lg mb-1">{comp.title}</h3>
                              <p className="text-sm text-muted-foreground">{comp.description}</p>
                            </div>
                            <Badge variant={comp.status === 'Open' ? 'default' : 'secondary'}>
                              {comp.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
                            <div>
                              <span className="text-muted-foreground">Prize Pool:</span>
                              <p className="font-semibold">{comp.prizePool}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Participants:</span>
                              <p className="font-semibold">{comp.participants}</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Category:</span>
                              <p className="font-semibold">{comp.category}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                              <Eye className="w-3 h-3 mr-1" />
                              View Details
                            </Button>
                            <Button variant="outline" size="sm">
                              <Edit className="w-3 h-3 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteCompetition(comp.id, comp.title)}
                            >
                              <Trash2 className="w-3 h-3 text-red-500" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hire Requests Tab */}
          <TabsContent value="hire">
            <Card>
              <CardHeader>
                <CardTitle>Hire Request Management</CardTitle>
                <CardDescription>Manage artist hiring requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { id: '1', client: 'Raj Kumar', artist: 'Priya Sharma', project: 'Portrait Commission', budget: '₹15,000', status: 'pending' },
                    { id: '2', client: 'Meera Patel', artist: 'Vikram Singh', project: 'Mural Design', budget: '₹50,000', status: 'approved' },
                    { id: '3', client: 'Arjun Reddy', artist: 'Ananya Gupta', project: 'Logo Design', budget: '₹8,000', status: 'completed' },
                  ].map((request) => (
                    <div key={request.id} className="flex items-center gap-4 p-4 rounded-lg border hover:shadow-md transition-all">
                      <div className="flex-1">
                        <h4 className="font-semibold mb-1">{request.project}</h4>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span>Client: {request.client}</span>
                          <span>Artist: {request.artist}</span>
                          <span>{request.budget}</span>
                        </div>
                      </div>
                      <Badge variant={
                        request.status === 'approved' ? 'default' :
                        request.status === 'completed' ? 'secondary' :
                        'outline'
                      }>
                        {request.status}
                      </Badge>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm">
                          <Eye className="w-3 h-3" />
                        </Button>
                        <Button variant="outline" size="sm">
                          <Edit className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
