import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import AIVerificationDialog from '../components/AIVerificationDialog';
import {
  Heart,
  MessageCircle,
  Share2,
  Upload,
  ArrowLeft,
  Trophy,
  Calendar,
  Users as UsersIcon,
  Plus,
  TrendingUp,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { artworks, competitions } from '../data/mockData';
import { artworksAPI } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export default function Community() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'artworks';
  
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [sellArtDialogOpen, setSellArtDialogOpen] = useState(false);
  const [aiVerificationOpen, setAiVerificationOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [likedArtworks, setLikedArtworks] = useState<string[]>([]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  // Track the uploaded artwork id and url for AI verification
  const [uploadedArtworkId, setUploadedArtworkId] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');

  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    tags: '',
  });

  const [sellArtForm, setSellArtForm] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
  });

  const handleLike = (id: string) => {
    setLikedArtworks((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title) {
      toast.error('Please add a title');
      return;
    }
    if (!uploadedFile) {
      toast.error('Please upload an artwork image');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('title', uploadForm.title);
      formData.append('description', uploadForm.description);
      formData.append('tags', uploadForm.tags);
      formData.append('image', uploadedFile);

      const data = await artworksAPI.create(formData);
      setUploadedArtworkId(data.artwork._id || data.artwork.id);
      setUploadedImageUrl(data.artwork.imageUrl);

      // Close upload dialog and open AI verification
      setUploadDialogOpen(false);
      setAiVerificationOpen(true);
    } catch (err: any) {
      toast.error(err.message || 'Failed to upload artwork');
    } finally {
      setUploading(false);
    }
  };

  const handleVerificationComplete = (isAI: boolean) => {
    if (isAI) {
      toast.warning('AI-generated artwork detected. Your post will be marked accordingly.');
    } else {
      toast.success('Artwork uploaded successfully!');
    }
    setUploadForm({ title: '', description: '', tags: '' });
    setUploadedFile(null);
    setUploadedArtworkId('');
    setUploadedImageUrl('');
  };

  const handleSellArtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sellArtForm.title || !sellArtForm.price) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success('Artwork listed for sale successfully!');
    setSellArtDialogOpen(false);
    setSellArtForm({ title: '', description: '', price: '', category: '' });
  };

  const handleRegisterCompetition = (compId: string) => {
    toast.success('Registered for competition successfully!');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary/10 to-accent/10 py-12 px-6">
        <div className="max-w-[1440px] mx-auto">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-4">Community</h1>
              <p className="text-lg text-muted-foreground">
                Share your artwork, connect with artists, and participate in competitions
              </p>
            </div>
            <div className="flex gap-3">
              <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" className="gap-2">
                    <Upload className="w-4 h-4" />
                    Upload Artwork
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Upload Your Artwork</DialogTitle>
                    <DialogDescription>Share your creation with the community</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUploadSubmit} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="artwork-file">Artwork Image *</Label>
                      <label htmlFor="artwork-file" className="block border-2 border-dashed rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer">
                        <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          {uploadedFile ? uploadedFile.name : 'Click to upload your artwork'}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                        <input
                          id="artwork-file"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileSelect}
                        />
                      </label>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        placeholder="Give your artwork a title"
                        value={uploadForm.title}
                        onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Tell us about your artwork..."
                        rows={3}
                        value={uploadForm.description}
                        onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tags">Tags</Label>
                      <Input
                        id="tags"
                        placeholder="watercolor, landscape, sunset (comma separated)"
                        value={uploadForm.tags}
                        onChange={(e) => setUploadForm({ ...uploadForm, tags: e.target.value })}
                      />
                    </div>
                    <div className="flex gap-3 justify-end">
                      <Button type="button" variant="outline" onClick={() => setUploadDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <Dialog open={sellArtDialogOpen} onOpenChange={setSellArtDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" variant="outline" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Sell Artwork
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Sell Your Artwork</DialogTitle>
                    <DialogDescription>List your artwork for sale to buyers</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSellArtSubmit} className="space-y-4 mt-4">
                    <div className="space-y-2">
                      <Label>Artwork Images</Label>
                      <div className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer">
                        <Upload className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Upload multiple images</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sell-title">Title *</Label>
                      <Input
                        id="sell-title"
                        placeholder="Artwork title"
                        value={sellArtForm.title}
                        onChange={(e) => setSellArtForm({ ...sellArtForm, title: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sell-description">Description</Label>
                      <Textarea
                        id="sell-description"
                        placeholder="Describe your artwork..."
                        rows={3}
                        value={sellArtForm.description}
                        onChange={(e) => setSellArtForm({ ...sellArtForm, description: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="sell-category">Category *</Label>
                        <Input
                          id="sell-category"
                          placeholder="e.g., Oil Painting"
                          value={sellArtForm.category}
                          onChange={(e) => setSellArtForm({ ...sellArtForm, category: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="sell-price">Price (₹) *</Label>
                        <Input
                          id="sell-price"
                          type="number"
                          placeholder="5000"
                          value={sellArtForm.price}
                          onChange={(e) => setSellArtForm({ ...sellArtForm, price: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 justify-end">
                      <Button type="button" variant="outline" onClick={() => setSellArtDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">List for Sale</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={(v) => navigate(`/community?tab=${v}`)}>
          <TabsList className="grid w-full max-w-md grid-cols-3 mb-8">
            <TabsTrigger value="artworks">Artworks</TabsTrigger>
            <TabsTrigger value="for-sale">For Sale</TabsTrigger>
            <TabsTrigger value="competitions">Competitions</TabsTrigger>
          </TabsList>

          {/* Artworks Tab */}
          <TabsContent value="artworks">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {artworks.map((artwork) => {
                const isLiked = likedArtworks.includes(artwork.id);
                const displayLikes = artwork.likes + (isLiked ? 1 : 0);
                
                return (
                  <Card key={artwork.id} className="group hover:shadow-xl transition-all overflow-hidden">
                    <div className="relative overflow-hidden cursor-pointer">
                      <img
                        src={artwork.image}
                        alt={artwork.title}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar className="w-10 h-10 cursor-pointer" onClick={() => navigate(`/profile/${artwork.artist}`)}>
                          <AvatarImage src={artwork.artistAvatar} />
                          <AvatarFallback>{artwork.artist[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold">{artwork.title}</h3>
                          <p className="text-sm text-muted-foreground cursor-pointer hover:text-primary" onClick={() => navigate(`/profile/${artwork.artist}`)}>
                            {artwork.artist}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 mb-3">
                        {artwork.tags.slice(0, 3).map((tag, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <div className="flex items-center gap-4">
                        <button
                          className={`flex items-center gap-1 hover:text-accent transition-colors ${
                            isLiked ? 'text-accent' : 'text-muted-foreground'
                          }`}
                          onClick={() => handleLike(artwork.id)}
                        >
                          <Heart className={`w-5 h-5 ${isLiked ? 'fill-accent' : ''}`} />
                          <span>{displayLikes.toLocaleString()}</span>
                        </button>
                        <button className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors">
                          <MessageCircle className="w-5 h-5" />
                          <span>{artwork.comments}</span>
                        </button>
                        <button className="flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors ml-auto">
                          <Share2 className="w-5 h-5" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* For Sale Tab */}
          <TabsContent value="for-sale">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {artworks.slice(0, 4).map((artwork) => (
                <Card key={artwork.id} className="group hover:shadow-xl transition-all cursor-pointer" onClick={() => navigate(`/community/artwork/${artwork.id}`)}>
                  <CardHeader className="p-0">
                    <div className="relative overflow-hidden">
                      <img
                        src={artwork.image}
                        alt={artwork.title}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <Badge className="absolute top-3 left-3 bg-green-500">For Sale</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={artwork.artistAvatar} />
                        <AvatarFallback>{artwork.artist[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold">{artwork.title}</h3>
                        <p className="text-xs text-muted-foreground">{artwork.artist}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {artwork.tags.slice(0, 2).map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Price</p>
                        <p className="text-xl font-bold text-primary">₹{(Math.random() * 10000 + 5000).toFixed(0).toLocaleString()}</p>
                      </div>
                      <Button onClick={(e) => { e.stopPropagation(); toast.success('Added to cart!'); }}>
                        Buy Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Competitions Tab */}
          <TabsContent value="competitions">
            <div className="space-y-6">
              {competitions.map((comp) => {
                const isOpen = comp.status === 'Open';
                
                return (
                  <Card key={comp.id} className="hover:shadow-xl transition-all">
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="relative overflow-hidden rounded-l-xl">
                        <img
                          src={comp.image}
                          alt={comp.title}
                          className="w-full h-full object-cover"
                        />
                        {isOpen ? (
                          <Badge className="absolute top-3 left-3 bg-green-500">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Open
                          </Badge>
                        ) : (
                          <Badge className="absolute top-3 left-3 bg-red-500">
                            <XCircle className="w-3 h-3 mr-1" />
                            Closed
                          </Badge>
                        )}
                      </div>
                      <div className="md:col-span-2 p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-2xl font-bold mb-2">{comp.title}</h3>
                            <p className="text-muted-foreground mb-4">{comp.description}</p>
                          </div>
                          <Badge variant="secondary" className="ml-4">
                            {comp.category}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-6 mb-6">
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm">
                              <Trophy className="w-4 h-4 text-primary" />
                              <span className="text-muted-foreground">Prize Pool:</span>
                              <span className="font-semibold">{comp.prizePool}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <UsersIcon className="w-4 h-4 text-primary" />
                              <span className="text-muted-foreground">Participants:</span>
                              <span className="font-semibold">{comp.participants}</span>
                            </div>
                          </div>
                          <div className="space-y-3">
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="w-4 h-4 text-primary" />
                              <span className="text-muted-foreground">Registration:</span>
                              <span className="font-semibold">{new Date(comp.registrationDeadline).toLocaleDateString('en-IN')}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="w-4 h-4 text-primary" />
                              <span className="text-muted-foreground">Submission:</span>
                              <span className="font-semibold">{new Date(comp.submissionDeadline).toLocaleDateString('en-IN')}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-3">
                          <Button
                            size="lg"
                            disabled={!isOpen}
                            onClick={() => handleRegisterCompetition(comp.id)}
                          >
                            {isOpen ? 'Register Now' : 'Registration Closed'}
                          </Button>
                          <Button size="lg" variant="outline" onClick={() => navigate(`/community/competition/${comp.id}`)}>
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* AI Verification Dialog */}
      <AIVerificationDialog
        artworkId={uploadedArtworkId}
        imageUrl={uploadedImageUrl}
        isOpen={aiVerificationOpen}
        onClose={() => setAiVerificationOpen(false)}
        onVerificationComplete={handleVerificationComplete}
      />
    </div>
  );
}
