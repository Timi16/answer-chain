import { useParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { academicCategories } from '@/data/mockData'
import api, { Question, Comment } from '@/data/api'
import {
  ArrowLeft,
  Clock,
  Trophy,
  CheckCircle,
  ThumbsUp,
  ThumbsDown,
  Share,
  Bookmark,
  MessageCircle,
  Calculator,
  Atom,
  Laptop,
  TestTube,
  Dna,
  Settings,
  Heart,
  Users,
  Loader2
} from 'lucide-react'

const iconMap = {
  Calculator,
  Atom,
  Laptop,
  TestTube,
  Dna,
  Settings,
  Heart,
  Users,
}

function QuestionDetail() {
  const { id } = useParams<{ id: string }>()
  const [question, setQuestion] = useState<Question | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchQuestionAndComments = async () => {
      if (!id) return

      try {
        setLoading(true)
        setError(null)

        // Fetch question and comments in parallel
        const [questionData, commentsData] = await Promise.all([
          api.questions.getById(id),
          api.comments.list(id)
        ])

        setQuestion(questionData)
        setComments(commentsData)
      } catch (err) {
        console.error('Error fetching question:', err)
        setError(err instanceof Error ? err.message : 'Failed to load question')
      } finally {
        setLoading(false)
      }
    }

    fetchQuestionAndComments()
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error || !question) {
    return (
      <div className="text-center space-y-6">
        <h1 className="text-3xl font-bold text-foreground">Question Not Found</h1>
        <p className="text-muted-foreground">{error || "The question you're looking for doesn't exist."}</p>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    )
  }

  // Map category name to category object
  const category = academicCategories.find(
    cat => cat.name.toLowerCase() === question.category.toLowerCase()
  )
  const IconComponent = category ? iconMap[category.icon as keyof typeof iconMap] : null
  const timeAgo = getTimeAgo(new Date(question.createdAt).getTime())

  return (
    <div className="space-y-6">
      {/* Back Navigation */}
      <div className="flex items-center gap-2">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Questions
          </Button>
        </Link>
      </div>

      {/* Main Question Section */}
      <div className="space-y-6 pb-8 border-b">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 space-y-4">
            <h1 className="text-4xl font-bold text-foreground leading-tight">
              {question.title}
            </h1>

            {/* Question Metadata */}
            <div className="flex items-center gap-4 flex-wrap">
              {category && (
                <Badge variant="secondary" className="text-sm">
                  {IconComponent && <IconComponent className="h-4 w-4 mr-2" />}
                  {category.name}
                </Badge>
              )}
              {question.bounty && (
                <Badge variant="default" className="text-sm bg-[var(--accent-orange)] hover:bg-[var(--accent-orange)]/90 text-[var(--accent-orange-foreground)]">
                  <Trophy className="w-4 h-4 mr-2" />
                  {question.bounty}
                </Badge>
              )}
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span className="text-sm">Asked {timeAgo}</span>
              </div>
            </div>
          </div>

          {/* Question Actions */}
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <ThumbsUp className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <ThumbsDown className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Share className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Question Content */}
        <div className="prose prose-lg prose-gray dark:prose-invert max-w-none">
          <p className="text-foreground leading-relaxed whitespace-pre-wrap text-lg">
            {question.details}
          </p>
        </div>

        {/* Tags */}
        {Array.isArray(question.tags) && question.tags.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {question.tags.map((tag, idx) => (
              <Badge key={`${tag}-${idx}`} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Answer Count */}
        <div className="flex items-center gap-1 text-muted-foreground pt-4">
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm">{comments.length} answer{comments.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Answers Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-foreground">
            {comments.length} Answer{comments.length !== 1 ? 's' : ''}
          </h2>
          <AnswerSubmissionModal 
            questionId={question.id || (question as any)._id} 
            questionTitle={question.title}
            onAnswerSubmitted={(newComment) => {
              setComments([...comments, newComment])
            }}
          >
            <Button className="bg-[var(--accent-orange)] hover:bg-[var(--accent-orange)]/90 text-[var(--accent-orange-foreground)]">
              Write an Answer
            </Button>
          </AnswerSubmissionModal>
        </div>

        {comments.length === 0 ? (
          <div className="text-center py-12 border rounded-lg bg-muted/30">
            <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No answers yet</h3>
            <p className="text-muted-foreground mb-6">Be the first to answer this question!</p>
            <AnswerSubmissionModal 
              questionId={question.id || (question as any)._id}
              questionTitle={question.title}
              onAnswerSubmitted={(newComment) => {
                setComments([newComment])
              }}
            >
              <Button size="lg" className="bg-[var(--accent-orange)] hover:bg-[var(--accent-orange)]/90 text-[var(--accent-orange-foreground)]">
                Write an Answer
              </Button>
            </AnswerSubmissionModal>
          </div>
        ) : (
          <div className="space-y-8">
            {comments.map((comment, index) => (
              <div key={comment.id} className="relative flex items-start gap-6">
                {/* Timeline Line */}
                {index < comments.length - 1 && (
                  <div className="absolute left-6 top-12 w-0.5 h-full bg-border"></div>
                )}

                {/* Timeline Node */}
                <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-4 border-background z-10 bg-primary text-primary-foreground">
                  <MessageCircle className="w-6 h-6" />
                </div>

                {/* Answer Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-foreground">Anonymous</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{getTimeAgo(new Date(comment.createdAt).getTime())}</span>
                        </div>
                      </div>
                    </div>

                    {/* Answer Actions */}
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm">
                        <ThumbsUp className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <ThumbsDown className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Share className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Answer Content */}
                  <div className="prose prose-gray dark:prose-invert max-w-none">
                    <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                      {comment.content}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getTimeAgo(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

interface AnswerModalProps {
  children: React.ReactNode
  questionId: string
  questionTitle: string
  onAnswerSubmitted: (comment: Comment) => void
}

function AnswerSubmissionModal({ children, questionId, questionTitle, onAnswerSubmitted }: AnswerModalProps) {
  const [answerContent, setAnswerContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const handleSubmit = async () => {
    if (!answerContent.trim()) return

    setIsSubmitting(true)

    try {
      const newComment = await api.comments.create(questionId, {
        content: answerContent.trim()
      })

      // Reset form and close modal
      setAnswerContent('')
      setIsOpen(false)
      
      // Notify parent component
      onAnswerSubmitted(newComment)
    } catch (error) {
      console.error('Error submitting answer:', error)
      alert(error instanceof Error ? error.message : 'Failed to submit answer')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {children}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col h-full">
        <SheetHeader className="space-y-3 px-6 pt-6 pb-4 border-b">
          <SheetTitle className="text-left">Write Your Answer</SheetTitle>
          <SheetDescription className="text-left">
            Responding to: <span className="font-medium">{questionTitle}</span>
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground mb-4">
                Your Answer
              </label>
              <Textarea
                placeholder="Share your knowledge and help others learn...

Be specific and explain your reasoning. Include relevant examples and sources when possible."
                value={answerContent}
                onChange={(e) => setAnswerContent(e.target.value)}
                className="min-h-[250px] resize-none"
              />
            </div>

            <div className="space-y-4">
              <div className="text-sm text-muted-foreground">
                <h4 className="font-medium text-foreground mb-2">Tips for a great answer:</h4>
                <ul className="space-y-1 list-disc list-inside">
                  <li>Explain your reasoning step by step</li>
                  <li>Include relevant examples or analogies</li>
                  <li>Cite sources when applicable</li>
                  <li>Be clear and concise</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t px-6 py-4">
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!answerContent.trim() || isSubmitting}
              className="flex-1 bg-[var(--accent-orange)] hover:bg-[var(--accent-orange)]/90 text-[var(--accent-orange-foreground)]"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Answer'}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export default QuestionDetail