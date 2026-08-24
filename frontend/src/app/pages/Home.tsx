import React from 'react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Star, Clock, Users, BookOpen, ShoppingBag, Heart, ArrowRight, Award, TrendingUp } from 'lucide-react';
import { courses, products, artworks, services } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { toast } from 'sonner';

export default function Home() {
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, wishlist } = useApp();

  const handleAddToCart = (item: any, type: 'course' | 'product') => {
    addToCart({
      id: item.id,
      type,
      title: item.title,
      price: item.price,
      image: item.image,
    });
    toast.success('Added to cart!');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-accent/10 to-background py-20 px-6">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4" variant="secondary">
                <Award className="w-3 h-3 mr-1" />
                India's Premier Artist Platform
              </Badge>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Learn, Create & Earn from Your{' '}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Artistic Passion
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Join thousands of artists learning from expert-led courses, sharing their work, and earning through commissions. Start with free trials today!
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" onClick={() => navigate('/courses')} className="gap-2">
                  Explore Courses
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button size="lg" variant="outline" onClick={() => navigate('/hire-artist')} className="gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  Hire an Artist
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-6 mt-12">
                {[
                  { label: 'Active Students', value: '10K+', icon: Users },
                  { label: 'Expert Courses', value: '150+', icon: BookOpen },
                  { label: 'Art Products', value: '500+', icon: ShoppingBag },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i}>
                      <Icon className="w-6 h-6 text-primary mb-2" />
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&q=80"
                  alt="Artist at work"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-card p-6 rounded-2xl shadow-xl border-2">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-3 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">₹50K+</div>
                    <div className="text-sm text-muted-foreground">Avg. Artist Earnings</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-16 px-6">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Courses</h2>
              <p className="text-muted-foreground">Start learning with our expert-led courses</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/courses')}>
              View All Courses
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 6).map((course) => (
              <Card
                key={course.id}
                className="group cursor-pointer hover:shadow-xl transition-all border-2 hover:border-primary/50"
                onClick={() => navigate(`/courses/${course.id}`)}
              >
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden rounded-t-xl">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {course.hasFreeTrail && (
                      <Badge className="absolute top-3 left-3 bg-accent">
                        {course.trialDays} Days Free Trial
                      </Badge>
                    )}
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute top-3 right-3 rounded-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(course.id);
                      }}
                    >
                      <Heart className={`w-4 h-4 ${wishlist.includes(course.id) ? 'fill-accent text-accent' : ''}`} />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <Badge variant="secondary" className="mb-2">
                    {course.category}
                  </Badge>
                  <h3 className="font-semibold mb-2 line-clamp-2">{course.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{course.instructor}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span>{course.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{course.students.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{course.duration}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex items-center justify-between">
                  <div className="text-2xl font-bold">₹{course.price.toLocaleString()}</div>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(course, 'course');
                    }}
                  >
                    Enroll Now
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trending Artworks */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Trending Artworks</h2>
              <p className="text-muted-foreground">Discover amazing art from our community</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/community')}>
              Explore Community
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {artworks.slice(0, 6).map((artwork) => (
              <Card key={artwork.id} className="group cursor-pointer hover:shadow-xl transition-all overflow-hidden">
                <div className="relative overflow-hidden">
                  <img
                    src={artwork.image}
                    alt={artwork.title}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={artwork.artistAvatar} />
                      <AvatarFallback>{artwork.artist[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-sm">{artwork.title}</h3>
                      <p className="text-xs text-muted-foreground">{artwork.artist}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {artwork.tags.slice(0, 3).map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <button className="flex items-center gap-1 hover:text-accent transition-colors">
                      <Heart className="w-4 h-4" />
                      <span>{artwork.likes.toLocaleString()}</span>
                    </button>
                    <span>{artwork.comments} comments</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Art Supplies */}
      <section className="py-16 px-6">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Popular Art Supplies</h2>
              <p className="text-muted-foreground">Shop high-quality materials at affordable prices</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/store')}>
              Browse Store
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.slice(0, 4).map((product) => (
              <Card
                key={product.id}
                className="group cursor-pointer hover:shadow-xl transition-all border-2 hover:border-primary/50"
                onClick={() => navigate(`/store/${product.id}`)}
              >
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden rounded-t-xl">
                    <img
                      src={product.image}
                      alt={product.title}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <Button
                      size="icon"
                      variant="secondary"
                      className="absolute top-3 right-3 rounded-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleWishlist(product.id);
                      }}
                    >
                      <Heart className={`w-4 h-4 ${wishlist.includes(product.id) ? 'fill-accent text-accent' : ''}`} />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <Badge variant="secondary" className="mb-2 text-xs">
                    {product.category}
                  </Badge>
                  <h3 className="font-semibold mb-2 line-clamp-2 text-sm">{product.title}</h3>
                  <div className="flex items-center gap-2 text-sm mb-2">
                    <div className="flex items-center">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="ml-1">{product.rating}</span>
                    </div>
                    <span className="text-muted-foreground">({product.reviews})</span>
                  </div>
                  <div className="text-xl font-bold mb-3">₹{product.price.toLocaleString()}</div>
                  <Button
                    className="w-full"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product, 'product');
                    }}
                  >
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Top Earning Artists */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2">Top Earning Artists</h2>
              <p className="text-muted-foreground">Hire talented artists for your projects</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/hire-artist')}>
              View All Artists
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <Card
                key={service.id}
                className="group cursor-pointer hover:shadow-xl transition-all"
                onClick={() => navigate(`/hire-artist/${service.id}`)}
              >
                <CardHeader className="p-0">
                  <div className="relative overflow-hidden rounded-t-xl">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Avatar>
                      <AvatarImage src={service.artistAvatar} />
                      <AvatarFallback>{service.artist[0]}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">{service.artist}</h3>
                      <div className="flex items-center gap-1 text-xs">
                        <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        <span>{service.rating}</span>
                        <span className="text-muted-foreground">({service.reviews})</span>
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="mb-2">
                    {service.category}
                  </Badge>
                  <h4 className="font-semibold mb-2">{service.title}</h4>
                  <div className="text-lg font-bold text-primary">₹{service.price.toLocaleString()}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-[1440px] mx-auto">
          <div className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-12 text-center text-primary-foreground">
            <h2 className="text-4xl font-bold mb-4">Ready to Start Your Creative Journey?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of artists learning, creating, and earning on ArtConnect
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" variant="secondary" onClick={() => navigate('/courses')}>
                Start Learning Today
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-primary" onClick={() => navigate('/hire-artist')}>
                Become an Artist
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
