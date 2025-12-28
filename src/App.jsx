import React, { useState, useEffect } from 'react';
import { 
  Book, Heart, Star, Play, Pause, Volume2, Lock, Unlock,
  Search, User, LogOut, ChevronLeft, ChevronRight,
  Share2, DollarSign, Award, Eye, Library, Menu, Plus, Edit2, Trash2
} from 'lucide-react';

const FictionHome = () => {
  // ========== STATE ==========
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [books, setBooks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [loading, setLoading] = useState(true);
  const [authForm, setAuthForm] = useState({ email: '', password: '', name: '', referralCode: '' });
  const [authMode, setAuthMode] = useState('login');
  const [commentForm, setCommentForm] = useState({ rating: 5, comment: '' });
  const [adminForm, setAdminForm] = useState({ 
    title: '', author: '', genre: 'Romance', cover: '', 
    description: '', type: 'short', status: 'ongoing' 
  });
  const [chapterForm, setChapterForm] = useState({ title: '', content: '' });
  const [selectedBookForChapter, setSelectedBookForChapter] = useState(null);

  // ========== INITIALIZATION ==========
  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    try {
      const usersData = await window.storage.get('users');
      if (usersData) {
        setUsers(JSON.parse(usersData.value));
      } else {
        const demoUsers = [
          { id: 'admin-1', email: 'admin@fictionhome.com', password: 'admin123', role: 'admin', name: 'Admin User', coins: 1000, favorites: [], library: [], referralCode: 'ADMIN001' },
          { id: 'reader-1', email: 'reader@fictionhome.com', password: 'reader123', role: 'reader', name: 'Demo Reader', coins: 5, favorites: [], library: [], referralCode: 'READER001' }
        ];
        await window.storage.set('users', JSON.stringify(demoUsers));
        setUsers(demoUsers);
      }

      const booksData = await window.storage.get('books');
      if (booksData) {
        setBooks(JSON.parse(booksData.value));
      } else {
        const demoBooks = createDemoBooks();
        await window.storage.set('books', JSON.stringify(demoBooks));
        setBooks(demoBooks);
      }
      setLoading(false);
    } catch (error) {
      const demoUsers = [
        { id: 'admin-1', email: 'admin@fictionhome.com', password: 'admin123', role: 'admin', name: 'Admin User', coins: 1000, favorites: [], library: [], referralCode: 'ADMIN001' },
        { id: 'reader-1', email: 'reader@fictionhome.com', password: 'reader123', role: 'reader', name: 'Demo Reader', coins: 5, favorites: [], library: [], referralCode: 'READER001' }
      ];
      setUsers(demoUsers);
      setBooks(createDemoBooks());
      setLoading(false);
    }
  };

  const createDemoBooks = () => {
    const genres = ['Werewolf', 'Vampire', 'Romance', 'Fantasy', 'Mafia', 'Erotical', 'Drama', 'Paranormal', 'LGBTQ'];
    const books = [];
    
    genres.forEach((genre, idx) => {
      // Short story
      books.push({
        id: `book-short-${idx}`,
        title: `${genre} Hearts`,
        author: `Author ${idx + 1}`,
        genre,
        cover: `https://picsum.photos/seed/${idx}short/300/400`,
        description: `A captivating ${genre.toLowerCase()} tale filled with passion and intrigue.`,
        type: 'short',
        status: 'completed',
        rating: (4 + Math.random()).toFixed(1),
        views: Math.floor(Math.random() * 10000) + 1000,
        chapters: generateChapters(20, `book-short-${idx}`),
        comments: []
      });
      
      // Long story
      books.push({
        id: `book-long-${idx}`,
        title: `The ${genre} Chronicles`,
        author: `Author ${idx + 10}`,
        genre,
        cover: `https://picsum.photos/seed/${idx}long/300/400`,
        description: `An epic ${genre.toLowerCase()} saga spanning realms and time.`,
        type: 'long',
        status: idx % 2 === 0 ? 'ongoing' : 'completed',
        rating: (4 + Math.random()).toFixed(1),
        views: Math.floor(Math.random() * 50000) + 5000,
        chapters: generateChapters(45, `book-long-${idx}`),
        comments: []
      });
    });
    
    return books;
  };

  const generateChapters = (count, bookId) => {
    return Array.from({ length: count }, (_, i) => ({
      id: `${bookId}-ch-${i + 1}`,
      number: i + 1,
      title: `Chapter ${i + 1}: ${['The Beginning', 'Dark Secrets', 'New Allies', 'Betrayal', 'Truth Revealed'][i % 5]}`,
      content: `Chapter ${i + 1} content starts here. This is an engaging story that captivates readers with incredible depth and emotion. The narrative unfolds with complex characters facing challenges that test their resolve and courage. Through triumph and tragedy, hope and despair, the story continues to captivate and engage, leaving readers eager for more of this unforgettable journey.`.repeat(20),
      locked: i >= 3
    }));
  };

  // ========== SAVE FUNCTIONS ==========
  const saveUsers = async (updatedUsers) => {
    setUsers(updatedUsers);
    try {
      await window.storage.set('users', JSON.stringify(updatedUsers));
    } catch (e) {
      console.error('Error saving users:', e);
    }
  };

  const saveBooks = async (updatedBooks) => {
    setBooks(updatedBooks);
    try {
      await window.storage.set('books', JSON.stringify(updatedBooks));
    } catch (e) {
      console.error('Error saving books:', e);
    }
  };

  // ========== AUTH FUNCTIONS ==========
  const handleAuth = (e) => {
    e.preventDefault();
    
    if (authMode === 'login') {
      const user = users.find(u => u.email === authForm.email && u.password === authForm.password);
      if (user) {
        setCurrentUser(user);
        setCurrentPage(user.role === 'admin' ? 'admin' : 'dashboard');
      } else {
        alert('Invalid credentials');
      }
    } else {
      if (users.find(u => u.email === authForm.email)) {
        alert('Email already exists');
        return;
      }
      
      let coins = 5;
      
      if (authForm.referralCode) {
        const referrer = users.find(u => u.referralCode === authForm.referralCode.toUpperCase());
        if (referrer) {
          coins += 2;
          const updatedUsers = users.map(u => 
            u.id === referrer.id ? { ...u, coins: u.coins + 2 } : u
          );
          saveUsers(updatedUsers);
        }
      }
      
      const newUser = {
        id: `user-${Date.now()}`,
        email: authForm.email,
        password: authForm.password,
        name: authForm.name,
        role: 'reader',
        coins,
        favorites: [],
        library: [],
        referralCode: `REF${Math.random().toString(36).substr(2, 6).toUpperCase()}`
      };
      
      saveUsers([...users, newUser]);
      setCurrentUser(newUser);
      setCurrentPage('dashboard');
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setCurrentPage('home');
    setSelectedBook(null);
    setSelectedChapter(null);
    stopSpeaking();
  };

  // ========== COIN FUNCTIONS ==========
  const buyCoins = (amount, coins) => {
    if (!currentUser) return;
    
    if (window.confirm(`Simulate payment of $${amount} for ${coins} coins?`)) {
      const updatedUsers = users.map(u => 
        u.id === currentUser.id ? { ...u, coins: u.coins + coins } : u
      );
      saveUsers(updatedUsers);
      setCurrentUser({ ...currentUser, coins: currentUser.coins + coins });
      alert(`Successfully purchased ${coins} coins!`);
    }
  };

  const tipFictionHome = () => {
    const amount = parseFloat(prompt('Enter tip amount (minimum $1):'));
    if (!amount || amount < 1) {
      alert('Minimum tip is $1');
      return;
    }
    if (window.confirm(`Send $${amount} tip to Fiction Home?`)) {
      alert('Thank you for your support! 💜');
    }
  };

  // ========== BOOK INTERACTION FUNCTIONS ==========
  const toggleFavorite = (bookId) => {
    if (!currentUser) return;
    
    const updatedUsers = users.map(u => {
      if (u.id === currentUser.id) {
        const favorites = u.favorites.includes(bookId)
          ? u.favorites.filter(id => id !== bookId)
          : [...u.favorites, bookId];
        return { ...u, favorites };
      }
      return u;
    });
    
    saveUsers(updatedUsers);
    setCurrentUser(updatedUsers.find(u => u.id === currentUser.id));
  };

  const addToLibrary = (bookId) => {
    if (!currentUser || currentUser.library.includes(bookId)) return;
    
    const updatedUsers = users.map(u => 
      u.id === currentUser.id ? { ...u, library: [...u.library, bookId] } : u
    );
    
    saveUsers(updatedUsers);
    setCurrentUser(updatedUsers.find(u => u.id === currentUser.id));
  };

  const unlockChapter = (cost) => {
    if (!currentUser || currentUser.coins < cost) {
      alert(`Not enough coins! You need ${cost} coins.`);
      return false;
    }
    
    const updatedUsers = users.map(u => 
      u.id === currentUser.id ? { ...u, coins: u.coins - cost } : u
    );
    
    saveUsers(updatedUsers);
    setCurrentUser({ ...currentUser, coins: currentUser.coins - cost });
    return true;
  };

  // ========== AUDIO FUNCTIONS ==========
  const speakChapter = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = playbackRate;
      utterance.onend = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  // ========== COMMENT FUNCTIONS ==========
  const addComment = (bookId, rating, comment) => {
    const updatedBooks = books.map(book => {
      if (book.id === bookId) {
        return {
          ...book,
          comments: [...book.comments, {
            id: Date.now(),
            user: currentUser.name,
            rating,
            comment,
            date: new Date().toISOString()
          }]
        };
      }
      return book;
    });
    
    saveBooks(updatedBooks);
    setSelectedBook(updatedBooks.find(b => b.id === bookId));
  };

  // ========== ADMIN FUNCTIONS ==========
  const addBook = () => {
    if (!adminForm.title || !adminForm.author) {
      alert('Please fill in title and author');
      return;
    }
    
    const newBook = {
      id: `book-${Date.now()}`,
      ...adminForm,
      rating: '0.0',
      views: 0,
      chapters: [],
      comments: []
    };
    
    saveBooks([...books, newBook]);
    setAdminForm({
      title: '', author: '', genre: 'Romance', cover: '',
      description: '', type: 'short', status: 'ongoing'
    });
    alert('Book added successfully!');
  };

  const deleteBook = (bookId) => {
    if (window.confirm('Delete this book?')) {
      saveBooks(books.filter(b => b.id !== bookId));
      if (selectedBook?.id === bookId) {
        setSelectedBook(null);
      }
    }
  };

  const addChapter = (bookId) => {
    if (!chapterForm.title || !chapterForm.content) {
      alert('Please fill in chapter title and content');
      return;
    }
    
    const updatedBooks = books.map(book => {
      if (book.id === bookId) {
        const newChapter = {
          id: `${bookId}-ch-${book.chapters.length + 1}`,
          number: book.chapters.length + 1,
          title: chapterForm.title,
          content: chapterForm.content,
          locked: book.chapters.length >= 3
        };
        return { ...book, chapters: [...book.chapters, newChapter] };
      }
      return book;
    });
    
    saveBooks(updatedBooks);
    setChapterForm({ title: '', content: '' });
    setSelectedBookForChapter(null);
    alert('Chapter added successfully!');
  };

  const deleteChapter = (bookId, chapterId) => {
    if (window.confirm('Delete this chapter?')) {
      const updatedBooks = books.map(book => {
        if (book.id === bookId) {
          return {
            ...book,
            chapters: book.chapters.filter(ch => ch.id !== chapterId)
          };
        }
        return book;
      });
      saveBooks(updatedBooks);
    }
  };

  // ========== FILTER DATA ==========
  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'all' || book.genre === selectedGenre;
    return matchesSearch && matchesGenre;
  });

  const myLibraryBooks = currentUser ? books.filter(b => currentUser.library.includes(b.id)) : [];
  const myFavoriteBooks = currentUser ? books.filter(b => currentUser.favorites.includes(b.id)) : [];

  // ========== BOOK CARD COMPONENT ==========
  const BookCard = ({ book }) => {
    const isFavorite = currentUser?.favorites.includes(book.id);
    const totalCost = (book.chapters.length - 3) * 2;

    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
        <div className="relative">
          <img src={book.cover} alt={book.title} className="w-full h-64 object-cover" />
          <span className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold ${
            book.status === 'completed' ? 'bg-green-500' : 'bg-blue-500'
          } text-white`}>
            {book.status.toUpperCase()}
          </span>
          {currentUser && currentUser.role === 'reader' && (
            <button
              onClick={() => toggleFavorite(book.id)}
              className="absolute top-2 left-2 p-2 bg-white rounded-full shadow-lg hover:scale-110 transition"
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
            </button>
          )}
        </div>
        <div className="p-4">
          <span className="inline-block px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded mb-2">
            {book.genre}
          </span>
          <h3 className="font-bold text-lg mb-1">{book.title}</h3>
          <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
          <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
            <span className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              {book.rating}
            </span>
            <span className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {book.views.toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Book className="w-4 h-4" />
              {book.chapters.length}ch
            </span>
          </div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-gray-600">
              {book.type === 'short' ? 'Short (15-25ch)' : 'Long (25-60ch)'}
            </span>
            <span className="text-xs font-bold text-purple-600">
              {totalCost} coins
            </span>
          </div>
          <button
            onClick={() => {
              setSelectedBook(book);
              setCurrentPage('reading');
            }}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-2 rounded-lg hover:from-purple-700 hover:to-blue-700 transition"
          >
            {currentUser ? 'Read Now' : 'Preview'}
          </button>
        </div>
      </div>
    );
  };// LOADING STATE
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <Book className="w-16 h-16 text-purple-600 animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Loading Fiction Home...</p>
        </div>
      </div>
    );
  }

  // ========== HOME PAGE (GUEST) ==========
  if (currentPage === 'home') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="https://i.ibb.co/3ycMnpNK/grok-image-xtgfmnu.jpg" alt="Fiction Home" className="w-12 h-12 rounded-full" />
              <div>
                <h1 className="text-2xl font-bold text-purple-600">Fiction Home</h1>
                <p className="text-xs text-gray-600">Your gateway to amazing stories</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setAuthMode('login'); setCurrentPage('auth'); }}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
              >
                Login
              </button>
              <button
                onClick={() => { setAuthMode('signup'); setCurrentPage('auth'); }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Sign Up
              </button>
            </div>
          </div>
        </header>

        <section className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-5xl font-bold mb-4">Welcome to Fiction Home</h2>
            <p className="text-xl mb-8">Discover thousands of captivating stories across every genre</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <div className="bg-white/20 backdrop-blur-lg rounded-lg p-4">
                <p className="text-3xl font-bold">5</p>
                <p className="text-sm">Free Coins on Signup</p>
              </div>
              <div className="bg-white/20 backdrop-blur-lg rounded-lg p-4">
                <p className="text-3xl font-bold">3</p>
                <p className="text-sm">Free Chapters Every Book</p>
              </div>
              <div className="bg-white/20 backdrop-blur-lg rounded-lg p-4">
                <p className="text-3xl font-bold">2</p>
                <p className="text-sm">Coins Per Chapter</p>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-12">
          <h3 className="text-3xl font-bold mb-6">Browse Stories</h3>
          
          <div className="flex gap-4 mb-8 flex-wrap">
            <input
              type="text"
              placeholder="Search books..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 min-w-64 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
            />
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
            >
              <option value="all">All Genres</option>
              {['Werewolf', 'Vampire', 'Romance', 'Fantasy', 'Mafia', 'Erotical', 'Drama', 'Paranormal', 'LGBTQ'].map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  // ========== AUTH PAGE ==========
  if (currentPage === 'auth') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <img src="https://i.ibb.co/3ycMnpNK/grok-image-xtgfmnu.jpg" alt="Fiction Home" className="w-20 h-20 rounded-full mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-gray-800">
              {authMode === 'login' ? 'Welcome Back' : 'Join Fiction Home'}
            </h2>
            <p className="text-gray-600">
              {authMode === 'login' ? 'Login to continue reading' : 'Get 5 free coins on signup!'}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <input
                type="text"
                placeholder="Full Name"
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                required
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              required
            />
            {authMode === 'signup' && (
              <input
                type="text"
                placeholder="Referral Code (Optional)"
                value={authForm.referralCode}
                onChange={(e) => setAuthForm({ ...authForm, referralCode: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
              />
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-bold hover:from-purple-700 hover:to-blue-700 transition"
            >
              {authMode === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
              className="text-purple-600 hover:underline"
            >
              {authMode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Login'}
            </button>
          </div>

          <button
            onClick={() => setCurrentPage('home')}
            className="mt-4 w-full text-gray-600 hover:text-gray-800"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  // ========== READER DASHBOARD ==========
  if (currentPage === 'dashboard' && currentUser?.role === 'reader') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img src="https://i.ibb.co/3ycMnpNK/grok-image-xtgfmnu.jpg" alt="Fiction Home" className="w-10 h-10 rounded-full" />
                <h1 className="text-xl font-bold text-purple-600">Fiction Home</h1>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="bg-yellow-100 px-4 py-2 rounded-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-600" />
                  <span className="font-bold text-yellow-800">{currentUser.coins} Coins</span>
                </div>
                <button onClick={logout} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <LogOut className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl p-8 text-white mb-8">
            <h2 className="text-3xl font-bold mb-2">Welcome back, {currentUser.name}! 📚</h2>
            <p className="mb-6">Ready to dive into amazing stories?</p>
            <div className="flex gap-4 flex-wrap">
              <button
                onClick={() => buyCoins(1, 10)}
                className="bg-white text-purple-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                Buy 10 Coins - $1
              </button>
              <button
                onClick={() => buyCoins(5, 50)}
                className="bg-white text-purple-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                Buy 50 Coins - $5
              </button>
              <button
                onClick={() => buyCoins(10, 100)}
                className="bg-white text-purple-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                Buy 100 Coins - $10
              </button>
              <button
                onClick={() => buyCoins(50, 500)}
                className="bg-white text-purple-600 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
              >
                Buy 500 Coins - $50
              </button>
              <button
                onClick={tipFictionHome}
                className="bg-yellow-400 text-gray-900 px-6 py-3 rounded-lg font-bold hover:bg-yellow-300 transition"
              >
                💝 Tip Fiction Home
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h3 className="text-xl font-bold mb-4">🎁 Refer Friends & Earn</h3>
            <p className="text-gray-600 mb-4">Share your referral code and both you and your friend get 2 free coins!</p>
            <div className="flex gap-4">
              <input
                type="text"
                value={currentUser.referralCode}
                readOnly
                className="flex-1 px-4 py-2 border rounded-lg bg-gray-50"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(currentUser.referralCode);
                  alert('Referral code copied!');
                }}
                className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
              >
                Copy Code
              </button>
            </div>
          </div>

          <div className="flex gap-4 mb-6 overflow-x-auto">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-bold whitespace-nowrap"
            >
              All Books
            </button>
            <button
              onClick={() => setCurrentPage('my-library')}
              className="px-6 py-3 bg-white text-gray-700 rounded-lg font-bold hover:bg-gray-100 transition whitespace-nowrap"
            >
              My Library ({myLibraryBooks.length})
            </button>
            <button
              onClick={() => setCurrentPage('my-favorites')}
              className="px-6 py-3 bg-white text-gray-700 rounded-lg font-bold hover:bg-gray-100 transition whitespace-nowrap"
            >
              Favorites ({myFavoriteBooks.length})
            </button>
          </div>

          <div className="flex gap-4 mb-8 flex-wrap">
            <div className="flex-1 relative min-w-64">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search books..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-600"
            >
              <option value="all">All Genres</option>
              {['Werewolf', 'Vampire', 'Romance', 'Fantasy', 'Mafia', 'Erotical', 'Drama', 'Paranormal', 'LGBTQ'].map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ========== MY LIBRARY ==========
  if (currentPage === 'my-library') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setCurrentPage('dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-bold text-purple-600">My Library</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-yellow-100 px-4 py-2 rounded-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-600" />
                  <span className="font-bold text-yellow-800">{currentUser.coins} Coins</span>
                </div>
                <button onClick={logout} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <LogOut className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {myLibraryBooks.length === 0 ? (
            <div className="text-center py-20">
              <Library className="w-20 h-20 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-700 mb-2">Your library is empty</h3>
              <p className="text-gray-600 mb-6">Start reading books to build your library</p>
              <button
                onClick={() => setCurrentPage('dashboard')}
                className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition"
              >
                Browse Books
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {myLibraryBooks.map(book => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ========== MY FAVORITES ==========
  if (currentPage === 'my-favorites') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => setCurrentPage('dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <h1 className="text-xl font-bold text-purple-600">My Favorites</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-yellow-100 px-4 py-2 rounded-lg flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-600" />
                  <span className="font-bold text-yellow-800">{currentUser.coins} Coins</span>
                </div>
                <button onClick={logout} className="p-2 hover:bg-gray-100 rounded-lg transition">
                  <LogOut className="w-5 h-5 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {myFavoriteBooks.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="w-20 h-20 text-gray-400 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-700 mb-2">No favorites yet</h3>
              <p className="text-gray-600 mb-6">Heart the books you love to save them here</p>
              <button
                onClick={() => setCurrentPage('dashboard')}
                className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition"
              >
                Browse Books
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {myFavoriteBooks.map(book => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </div>
    );// ========== READING INTERFACE ==========
    if (currentPage === 'reading' && selectedBook) {
      return (
        <div className="min-h-screen bg-gray-50">
          <header className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedBook(null);
                    setSelectedChapter(null);
                    stopSpeaking();
                    setCurrentPage(currentUser ? 'dashboard' : 'home');
                  }}
                  className="flex items-center gap-2 hover:bg-gray-100 p-2 rounded-lg transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                  <span>Back</span>
                </button>
                {currentUser && (
                  <div className="bg-yellow-100 px-4 py-2 rounded-lg flex items-center gap-2">
                    <Award className="w-5 h-5 text-yellow-600" />
                    <span className="font-bold text-yellow-800">{currentUser.coins} Coins</span>
                  </div>
                )}
              </div>
            </div>
          </header>
  
          <div className="container mx-auto px-4 py-8">
            {!selectedChapter ? (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden mb-8">
                  <div className="md:flex">
                    <img src={selectedBook.cover} alt={selectedBook.title} className="w-full md:w-64 h-96 object-cover" />
                    <div className="p-8 flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded mb-2">
                            {selectedBook.genre}
                          </span>
                          <h1 className="text-3xl font-bold mb-2">{selectedBook.title}</h1>
                          <p className="text-gray-600 mb-4">by {selectedBook.author}</p>
                        </div>
                        {currentUser && currentUser.role === 'reader' && (
                          <button
                            onClick={() => toggleFavorite(selectedBook.id)}
                            className="p-3 hover:bg-gray-100 rounded-full transition"
                          >
                            <Heart className={`w-6 h-6 ${currentUser.favorites.includes(selectedBook.id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`} />
                          </button>
                        )}
                      </div>
  
                      <p className="text-gray-700 mb-6">{selectedBook.description}</p>
  
                      <div className="flex items-center gap-6 mb-6">
                        <div className="flex items-center gap-2">
                          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                          <span className="font-bold">{selectedBook.rating}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Eye className="w-5 h-5 text-gray-600" />
                          <span>{selectedBook.views.toLocaleString()} views</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Book className="w-5 h-5 text-gray-600" />
                          <span>{selectedBook.chapters.length} chapters</span>
                        </div>
                      </div>
  
                      <div className="flex gap-4">
                        <button
                          onClick={() => {
                            if (currentUser) addToLibrary(selectedBook.id);
                            setSelectedChapter(selectedBook.chapters[0]);
                          }}
                          className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 rounded-lg font-bold hover:from-purple-700 hover:to-blue-700 transition"
                        >
                          Start Reading
                        </button>
                        <button
                          onClick={() => {
                            const text = `Check out "${selectedBook.title}" on Fiction Home!`;
                            if (navigator.share) {
                              navigator.share({ title: selectedBook.title, text });
                            } else {
                              alert('Share: ' + text);
                            }
                          }}
                          className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                          <Share2 className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
  
                <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
                  <h2 className="text-2xl font-bold mb-6">Chapters</h2>
                  <div className="space-y-3">
                    {selectedBook.chapters.map((chapter) => (
                      <div
                        key={chapter.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition cursor-pointer"
                        onClick={() => {
                          if (!chapter.locked || currentUser) {
                            setSelectedChapter(chapter);
                            if (currentUser) addToLibrary(selectedBook.id);
                          }
                        }}
                      >
                        <div className="flex items-center gap-4">
                          {chapter.locked ? (
                            <Lock className="w-5 h-5 text-gray-400" />
                          ) : (
                            <Unlock className="w-5 h-5 text-green-500" />
                          )}
                          <div>
                            <h3 className="font-bold">{chapter.title}</h3>
                            {chapter.locked && (
                              <p className="text-sm text-gray-600">
                                {currentUser ? '2 coins to read, 4 for audio' : 'Login to unlock'}
                              </p>
                            )}
                            {!currentUser && chapter.number === 1 && (
                              <p className="text-sm text-green-600">Free preview available</p>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    ))}
                  </div>
                </div>
  
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold mb-6">Comments & Reviews</h2>
                  
                  {currentUser && (
                    <div className="mb-8 p-6 bg-gray-50 rounded-lg">
                      <h3 className="font-bold mb-4">Leave a Review</h3>
                      <div className="flex gap-2 mb-4">
                        {[1, 2, 3, 4, 5].map(star => (
                          <button
                            key={star}
                            onClick={() => setCommentForm({ ...commentForm, rating: star })}
                            className="hover:scale-110 transition"
                          >
                            <Star className={`w-6 h-6 ${star <= commentForm.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={commentForm.comment}
                        onChange={(e) => setCommentForm({ ...commentForm, comment: e.target.value })}
                        placeholder="Share your thoughts..."
                        className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-600 mb-4"
                        rows="3"
                      />
                      <button
                        onClick={() => {
                          if (commentForm.comment.trim()) {
                            addComment(selectedBook.id, commentForm.rating, commentForm.comment);
                            setCommentForm({ rating: 5, comment: '' });
                            alert('Review posted!');
                          }
                        }}
                        className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition"
                      >
                        Post Review
                      </button>
                    </div>
                  )}
  
                  <div className="space-y-4">
                    {selectedBook.comments.length === 0 ? (
                      <p className="text-gray-600 text-center py-8">No reviews yet. Be the first to review!</p>
                    ) : (
                      selectedBook.comments.map(comment => (
                        <div key={comment.id} className="border-b pb-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold">{comment.user}</span>
                            <div className="flex gap-1">
                              {[...Array(comment.rating)].map((_, i) => (
                                <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-700">{comment.comment}</p>
                          <p className="text-xs text-gray-500 mt-2">{new Date(comment.date).toLocaleDateString()}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
                  <div className="flex items-center justify-between mb-6">
                    <button
                      onClick={() => {
                        setSelectedChapter(null);
                        stopSpeaking();
                      }}
                      className="flex items-center gap-2 text-purple-600 hover:text-purple-700"
                    >
                      <ChevronLeft className="w-5 h-5" />
                      Back to Chapters
                    </button>
                    
                    {currentUser && selectedChapter.locked && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            if (unlockChapter(2)) {
                              alert('Chapter unlocked!');
                            }
                          }}
                          className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm"
                        >
                          Unlock (2 coins)
                        </button>
                        <button
                          onClick={() => {
                            if (unlockChapter(4)) {
                              speakChapter(selectedChapter.content);
                            }
                          }}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm flex items-center gap-2"
                        >
                          <Volume2 className="w-4 h-4" />
                          Audio (4 coins)
                        </button>
                      </div>
                    )}
                  </div>
  
                  <h1 className="text-3xl font-bold mb-2">{selectedChapter.title}</h1>
                  <p className="text-gray-600 mb-6">{selectedBook.title} by {selectedBook.author}</p>
  
                  {!currentUser || !selectedChapter.locked ? (
                    <div className="bg-gray-50 rounded-lg p-4 mb-6 flex items-center justify-between">
                      <button
                        onClick={() => {
                          if (isPlaying) {
                            stopSpeaking();
                          } else {
                            speakChapter(selectedChapter.content);
                          }
                        }}
                        className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        {isPlaying ? 'Pause' : 'Listen'}
                      </button>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">Speed:</span>
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                          <button
                            key={speed}
                            onClick={() => {
                              setPlaybackRate(speed);
                              if (isPlaying) {
                                stopSpeaking();
                                speakChapter(selectedChapter.content);
                              }
                            }}
                            className={`px-3 py-1 rounded text-sm ${playbackRate === speed ? 'bg-purple-600 text-white' : 'bg-white text-gray-700'}`}
                          >
                            {speed}x
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
  
                  <div className="prose max-w-none">
                    {!currentUser ? (
                      <div>
                        <p className="whitespace-pre-wrap leading-relaxed">
                          {selectedChapter.content.split(' ').slice(0, 280).join(' ')}...
                        </p>
                        <div className="mt-8 p-6 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg text-center">
                          <Lock className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                          <h3 className="text-xl font-bold mb-2">Want to read more?</h3>
                          <p className="text-gray-700 mb-4">Sign up to get 5 free coins and unlock this chapter!</p>
                          <button
                            onClick={() => {
                              setCurrentPage('auth');
                              setAuthMode('signup');
                            }}
                            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition"
                          >
                            Sign Up Now
                          </button>
                        </div>
                      </div>
                    ) : selectedChapter.locked ? (
                      <div className="text-center py-20">
                        <Lock className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-2xl font-bold text-gray-700 mb-2">This chapter is locked</h3>
                        <p className="text-gray-600 mb-6">Unlock with 2 coins to continue reading</p>
                        <div className="flex gap-4 justify-center">
                          <button
                            onClick={() => {
                              if (unlockChapter(2)) {
                                alert('Chapter unlocked!');
                              }
                            }}
                            className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition"
                          >
                            Unlock (2 coins)
                          </button>
                          <button
                            onClick={() => setCurrentPage('dashboard')}
                            className="border border-purple-600 text-purple-600 px-6 py-3 rounded-lg hover:bg-purple-50 transition"
                          >
                            Buy More Coins
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed">{selectedChapter.content}</p>
                    )}
                  </div>
  
                  {!selectedChapter.locked && (
                    <div className="flex justify-between mt-8 pt-8 border-t">
                      <button
                        onClick={() => {
                          const currentIdx = selectedBook.chapters.findIndex(ch => ch.id === selectedChapter.id);
                          if (currentIdx > 0) {
                            setSelectedChapter(selectedBook.chapters[currentIdx - 1]);
                            stopSpeaking();
                          }
                        }}
                        disabled={selectedBook.chapters.findIndex(ch => ch.id === selectedChapter.id) === 0}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-5 h-5" />
                        Previous
                      </button>
                      <button
                        onClick={() => {
                          const currentIdx = selectedBook.chapters.findIndex(ch => ch.id === selectedChapter.id);
                          if (currentIdx < selectedBook.chapters.length - 1) {
                            setSelectedChapter(selectedBook.chapters[currentIdx + 1]);
                            stopSpeaking();
                          }
                        }}
                        disabled={selectedBook.chapters.findIndex(ch => ch.id === selectedChapter.id) === selectedBook.chapters.length - 1}
                        className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }// ========== ADMIN DASHBOARD ==========
  if (currentPage === 'admin' && currentUser?.role === 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-md sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-purple-600">Admin Dashboard</h1>
              <button onClick={logout} className="p-2 hover:bg-gray-100 rounded-lg transition">
                <LogOut className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold mb-6">Add New Book</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Title"
                value={adminForm.title}
                onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              />
              <input
                type="text"
                placeholder="Author"
                value={adminForm.author}
                onChange={(e) => setAdminForm({ ...adminForm, author: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              />
              <select
                value={adminForm.title}
                onChange={(e) => setAdminForm({ ...adminForm, title: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              />
              <input
                type="text"
                placeholder="Author"
                value={adminForm.author}
                onChange={(e) => setAdminForm({ ...adminForm, author: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              />
              <select
                value={adminForm.genre}
                onChange={(e) => setAdminForm({ ...adminForm, genre: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              >
                {['Romance', 'Fantasy', 'Werewolf', 'Vampire', 'Mafia', 'Erotical', 'Drama', 'Paranormal', 'LGBTQ'].map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Cover Image URL"
                value={adminForm.cover}
                onChange={(e) => setAdminForm({ ...adminForm, cover: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              />
              <select
                value={adminForm.type}
                onChange={(e) => setAdminForm({ ...adminForm, type: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="short">Short Story (15-25ch)</option>
                <option value="long">Long Story (25-60ch)</option>
              </select>
              <select
                value={adminForm.status}
                onChange={(e) => setAdminForm({ ...adminForm, status: e.target.value })}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
              <textarea
                placeholder="Description"
                value={adminForm.description}
                onChange={(e) => setAdminForm({ ...adminForm, description: e.target.value })}
                className="px-4 py-2 border rounded-lg col-span-2"
                rows="3"
              />
            </div>
            <button
              onClick={addBook}
              className="mt-4 bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Book
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold mb-6">Manage Books</h2>
            <div className="space-y-4">
              {books.map(book => (
                <div key={book.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <img src={book.cover} alt={book.title} className="w-16 h-20 object-cover rounded" />
                      <div>
                        <h3 className="font-bold">{book.title}</h3>
                        <p className="text-sm text-gray-600">by {book.author} â€¢ {book.chapters.length} chapters</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedBookForChapter(book)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Add Chapter
                      </button>
                      <button
                        onClick={() => deleteBook(book.id)}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {selectedBookForChapter?.id === book.id && (
                    <div className="border-t pt-4 mt-4 bg-gray-50 p-4 rounded">
                      <h4 className="font-bold mb-3">Add Chapter</h4>
                      <input
                        type="text"
                        placeholder="Chapter Title"
                        value={chapterForm.title}
                        onChange={(e) => setChapterForm({ ...chapterForm, title: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg mb-3"
                      />
                      <textarea
                        placeholder="Chapter Content"
                        value={chapterForm.content}
                        onChange={(e) => setChapterForm({ ...chapterForm, content: e.target.value })}
                        className="w-full px-4 py-2 border rounded-lg mb-3"
                        rows="5"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => addChapter(book.id)}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                        >
                          Save Chapter
                        </button>
                        <button
                          onClick={() => {
                            setSelectedBookForChapter(null);
                            setChapterForm({ title: '', content: '' });
                          }}
                          className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {book.chapters.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-bold mb-2">Chapters:</p>
                      <div className="space-y-2">
                        {book.chapters.map(ch => (
                          <div key={ch.id} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                            <span>{ch.title}</span>
                            <button
                              onClick={() => deleteChapter(book.id, ch.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <div className="min-h-screen flex items-center justify-center">
    <p>Unknown page</p>
  </div>;
};

export default FictionHome;