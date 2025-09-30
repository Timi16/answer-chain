import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, CheckCircle, AlertCircle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import QuestionTitle from '@/components/QuestionTitle'
import QuestionContent from '@/components/QuestionContent'
import CategorySelector from '@/components/CategorySelector'
import TagsInput from '@/components/TagsInput'
import BountyInput from '@/components/BountyInput'
import UserQuestionsList from '@/components/UserQuestionsList'
import api from '../data/api'


function AskQuestion() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [bounty, setBounty] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || !content.trim() || !selectedCategory) {
      setNotification({ type: 'error', message: 'Please fill in all required fields' })
      setTimeout(() => setNotification(null), 3000)
      return
    }

    setIsSubmitting(true)

    try {
      const userId = localStorage.getItem('userId') || '68daea5691dd776786b4f7e4';
      
      const payload = {
        title: title.trim(),
        details: content.trim(),
        category: selectedCategory,
        tags: tags,
        bounty: bounty ? parseInt(bounty, 10) : undefined,
        createdBy: userId,
      }

      console.log('Submitting question:', payload)

      const newQuestion = await api.questions.create(payload)
      
      console.log('Question created successfully:', newQuestion)
      console.log('Response keys:', Object.keys(newQuestion))
      console.log('Full response object:', newQuestion)

      // Reset form
      setTitle('')
      setContent('')
      setSelectedCategory('')
      setTags([])
      setBounty('')
      
      setNotification({ type: 'success', message: 'Question published successfully!' })
      
      // Don't redirect - just stay on the page so user can ask another question
      // Or refresh to show their new question in the list
      setTimeout(() => {
        setNotification(null)
      }, 3000)
    } catch (error) {
      console.error('Error submitting question:', error)
      setNotification({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'Failed to submit question. Please try again.' 
      })
      setTimeout(() => setNotification(null), 5000)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-background relative">
      {/* Notification Toast - Properly positioned to not block interactions */}
      {notification && (
        <div className="fixed top-20 right-4 z-[100] max-w-md pointer-events-auto">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-in slide-in-from-top-2 fade-in ${
            notification.type === 'success' 
              ? 'bg-green-50 border-green-200 text-green-900 dark:bg-green-950 dark:border-green-800 dark:text-green-100' 
              : 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-100'
          }`}>
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <span className="font-medium flex-1">{notification.message}</span>
            <button 
              onClick={() => setNotification(null)}
              className="flex-shrink-0 hover:opacity-70 transition-opacity"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-6 py-8">
        <PageHeader />
        
        <QuestionForm
          title={title}
          setTitle={setTitle}
          content={content}
          setContent={setContent}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          tags={tags}
          setTags={setTags}
          bounty={bounty}
          setBounty={setBounty}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
        
        <TipsSection />
        
        <RecentQuestionsSection />
      </div>
    </div>
  )
}

export default AskQuestion

function PageHeader() {
  return (
    <div className="mb-8">
      <Link 
        to="/" 
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Questions
      </Link>
      
      <h1 className="text-4xl font-bold text-foreground mb-2">Ask a Question</h1>
      <p className="text-xl text-muted-foreground">
        Get expert help from the academic community
      </p>
    </div>
  )
}

interface QuestionFormProps {
  title: string
  setTitle: (title: string) => void
  content: string
  setContent: (content: string) => void
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  tags: string[]
  setTags: (tags: string[]) => void
  bounty: string
  setBounty: (bounty: string) => void
  onSubmit: (e: React.FormEvent) => void
  isSubmitting: boolean
}

function QuestionForm({
  title,
  setTitle,
  content,
  setContent,
  selectedCategory,
  setSelectedCategory,
  tags,
  setTags,
  bounty,
  setBounty,
  onSubmit,
  isSubmitting
}: QuestionFormProps) {
  return (
    <div className="max-w-6xl">
      <form onSubmit={onSubmit} className="space-y-8">
        {/* Main Content - Two Column Layout */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Question */}
          <div className="lg:col-span-2 space-y-6">
            <QuestionTitle title={title} setTitle={setTitle} />
            <QuestionContent content={content} setContent={setContent} />
          </div>

          {/* Right Column - Category */}
          <div className="lg:col-span-1">
            <CategorySelector 
              selectedCategory={selectedCategory} 
              setSelectedCategory={setSelectedCategory} 
            />
          </div>
        </div>

        {/* Bottom Row - Tags and Bounty */}
        <div className="grid md:grid-cols-2 gap-6">
          <TagsInput tags={tags} setTags={setTags} />
          <BountyInput bounty={bounty} setBounty={setBounty} />
        </div>

        {/* Submit Section */}
        <div className="pt-6 border-t border-border">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="text-sm text-muted-foreground">
              By submitting, you agree to our community guidelines and terms of service.
            </div>
            <Button 
              type="submit" 
              size="lg"
              disabled={isSubmitting}
              className="bg-[var(--accent-orange)] hover:bg-[var(--accent-orange)]/90 text-white px-8 py-3 font-medium shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <Send className="w-5 h-5 mr-2" />
              {isSubmitting ? 'Publishing...' : 'Publish Question'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

function TipsSection() {
  return (
    <div className="max-w-4xl mt-12">
      <div className="p-6 bg-muted/30 rounded-lg">
        <h3 className="font-semibold text-foreground mb-4">Tips for Better Answers</h3>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>• Be specific and clear in your question title</li>
          <li>• Include relevant context and what you've tried</li>
          <li>• Choose the most appropriate category</li>
          <li>• Add relevant tags to help others find your question</li>
          <li>• Consider offering a bounty for urgent questions</li>
        </ul>
      </div>
    </div>
  )
}

function RecentQuestionsSection() {
  return (
    <div className="max-w-4xl mt-12">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-foreground">Your Recent Questions</h3>
        <Link 
          to="/" 
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          View all questions →
        </Link>
      </div>
      
      <UserQuestionsList />
    </div>
  )
}