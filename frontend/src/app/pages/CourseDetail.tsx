import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Separator } from '../components/ui/separator';
import { Progress } from '../components/ui/progress';
import {
  Star,
  Clock,
  Users,
  BookOpen,
  Play,
  Check,
  ArrowLeft,
  Heart,
  Share2,
  Award,
  FileText,
} from 'lucide-react';
import { courses } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, enrolledCourses, enrollCourse, toggleWishlist, wishlist } = useApp();
  const { user } = useAuth();
  const [selectedLesson, setSelectedLesson] = useState(0);

  const course = courses.find((c) => c.id === id);
  const isEnrolled = enrolledCourses.includes(id || '');

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Course not found</p>
          <Button onClick={() => navigate('/courses')}>Back to Courses</Button>
        </Card>
      </div>
    );
  }

  const handleEnroll = () => {
    if (isEnrolled) {
      toast.info('You are already enrolled in this course');
      return;
    }
    addToCart({
      id: course.id,
      type: 'course',
      title: course.title,
      price: course.price,
      image: course.image,
    });
    toast.success('Added to cart!');
  };

  const handleFreeTrial = () => {
    enrollCourse(course.id);
    toast.success(`${course.trialDays} days free trial activated!`);
  };

  const mockLessons = [
    { id: 1, title: 'Introduction to the Course', duration: '10:30', completed: isEnrolled },
    { id: 2, title: 'Understanding the Basics', duration: '15:45', completed: isEnrolled },
    { id: 3, title: 'Essential Techniques', duration: '20:15', completed: false },
    { id: 4, title: 'Practice Exercise 1', duration: '12:00', completed: false },
    { id: 5, title: 'Advanced Concepts', duration: '25:30', completed: false },
  ];

  const mockReviews = [
    { id: 1, name: 'Amit Sharma', rating: 5, comment: 'Excellent course! Very detailed and easy to follow.', avatar: 'https://i.pravatar.cc/150?img=11' },
    { id: 2, name: 'Priya Patel', rating: 4, comment: 'Great content, but could use more practice examples.', avatar: 'https://i.pravatar.cc/150?img=12' },
  ];

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 py-8 px-6">
        <div className="max-w-[1440px] mx-auto">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 -mt-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card className="mb-6 overflow-hidden">
              <div className="relative">
                <img src={course.image} alt={course.title} className="w-full h-96 object-cover" />
                {isEnrolled && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-green-500">Enrolled</Badge>
                  </div>
                )}
              </div>
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Badge>{course.category}</Badge>
                  <Badge variant="outline">{course.level}</Badge>
                  {course.hasFreeTrail && <Badge variant="secondary">{course.trialDays} Days Free Trial</Badge>}
                </div>
                <h1 className="text-3xl font-bold mb-4">{course.title}</h1>
                <p className="text-muted-foreground mb-6">
                  Master the art of {course.category.toLowerCase()} with comprehensive, step-by-step guidance from industry expert {course.instructor}. This course covers everything from fundamentals to advanced techniques.
                </p>

                <div className="flex items-center gap-6 text-sm">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-semibold">{course.rating}</span>
                    <span className="text-muted-foreground">(1,234 ratings)</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{course.students.toLocaleString()} students</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{course.duration}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    <span>{course.lessons} lessons</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="curriculum" className="mb-6">
              <TabsList className="w-full grid grid-cols-3">
                <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
                <TabsTrigger value="instructor">Instructor</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>

              <TabsContent value="curriculum" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-4">Course Content</h3>
                    <div className="space-y-2">
                      {mockLessons.map((lesson, index) => (
                        <div
                          key={lesson.id}
                          className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                            selectedLesson === index ? 'border-primary bg-primary/5' : 'hover:border-primary/50 cursor-pointer'
                          }`}
                          onClick={() => setSelectedLesson(index)}
                        >
                          <div className="flex items-center gap-3">
                            {lesson.completed ? (
                              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                                <Check className="w-5 h-5 text-white" />
                              </div>
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                                <Play className="w-4 h-4" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{lesson.title}</p>
                              <p className="text-sm text-muted-foreground">Lesson {index + 1}</p>
                            </div>
                          </div>
                          <span className="text-sm text-muted-foreground">{lesson.duration}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="instructor" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-6">
                      <Avatar className="w-20 h-20">
                        <AvatarImage src="https://i.pravatar.cc/150?img=20" />
                        <AvatarFallback>{course.instructor[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-lg">{course.instructor}</h3>
                        <p className="text-muted-foreground">Professional {course.category} Artist</p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            <span>4.9 Instructor Rating</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Award className="w-4 h-4" />
                            <span>15+ Years Experience</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <Separator className="my-4" />
                    <div>
                      <h4 className="font-semibold mb-2">About the Instructor</h4>
                      <p className="text-muted-foreground">
                        {course.instructor} is a renowned {course.category.toLowerCase()} artist with over 15 years of experience. They have taught thousands of students and have been featured in major art exhibitions across India. Their teaching style focuses on practical, hands-on learning with personalized feedback.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-4xl font-bold">{course.rating}</span>
                        <div>
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                            ))}
                          </div>
                          <p className="text-sm text-muted-foreground">Course Rating</p>
                        </div>
                      </div>
                    </div>
                    <Separator className="my-6" />
                    <div className="space-y-6">
                      {mockReviews.map((review) => (
                        <div key={review.id}>
                          <div className="flex items-start gap-3">
                            <Avatar>
                              <AvatarImage src={review.avatar} />
                              <AvatarFallback>{review.name[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold">{review.name}</span>
                                <div className="flex">
                                  {[...Array(review.rating)].map((_, i) => (
                                    <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                  ))}
                                </div>
                              </div>
                              <p className="text-muted-foreground">{review.comment}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-20">
              <CardContent className="p-6">
                <div className="text-3xl font-bold mb-2">₹{course.price.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground mb-6">One-time payment, lifetime access</p>

                {isEnrolled ? (
                  <div className="space-y-3">
                    <Button className="w-full" size="lg">
                      <Play className="w-4 h-4 mr-2" />
                      Continue Learning
                    </Button>
                    <Progress value={40} className="h-2" />
                    <p className="text-sm text-center text-muted-foreground">40% Complete</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Button className="w-full" size="lg" onClick={handleEnroll}>
                      Enroll Now
                    </Button>
                    {course.hasFreeTrail && (
                      <Button variant="outline" className="w-full" size="lg" onClick={handleFreeTrial}>
                        Start {course.trialDays} Days Free Trial
                      </Button>
                    )}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => toggleWishlist(course.id)}
                      >
                        <Heart className={`w-4 h-4 ${wishlist.includes(course.id) ? 'fill-accent text-accent' : ''}`} />
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                <Separator className="my-6" />

                <div className="space-y-4">
                  <h4 className="font-semibold">This course includes:</h4>
                  <ul className="space-y-3 text-sm">
                    {[
                      { icon: Clock, text: `${course.duration} on-demand video` },
                      { icon: FileText, text: `${course.lessons} lessons` },
                      { icon: BookOpen, text: 'Downloadable resources' },
                      { icon: Award, text: 'Certificate of completion' },
                      { icon: Users, text: 'Community access' },
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <item.icon className="w-4 h-4 text-primary" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
