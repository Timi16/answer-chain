import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { academicCategories } from '@/data/mockData'
import api, { Question } from '@/data/api'
import { Calculator, Atom, Laptop, TestTube, Dna, Settings, Heart, Users, Trophy, MessageCircle, ExternalLink, Loader2 } from 'lucide-react'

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

function UserQuestionsList() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserQuestions = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Fetch recent questions - limit to 3 for "Your Recent Questions"
        const response = await api.questions.list({ limit: 3, sort: 'recent' })
        setQuestions(response.data || [])
      } catch (err) {
        console.error('Error fetching user questions:', err)
        setError(err instanceof Error ? err.message : 'Failed to load questions')
      } finally {
        setLoading(false)
      }
    }

    fetchUserQuestions()
  }, [])
  
  const getTimeAgo = (timestamp: string): string => {
    const now = Date.now()
    const questionTime = new Date(timestamp).getTime()
    const diff = now - questionTime
    const days = Math.floor(diff / 86400000)
    const hours = Math.floor(diff / 3600000)
    
    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    return 'Recently'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">{error}</p>
      </div>
    )
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-8">
        <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">No recent questions found.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {questions.map((question) => {
        // Safely extract data with fallbacks
        const category = academicCategories.find(
          cat => cat.name.toLowerCase() === (question?.category || '').toLowerCase()
        )
        const IconComponent = category ? iconMap[category.icon as keyof typeof iconMap] : null
        const questionId = question.id || (question as any)._id
        const tags = Array.isArray(question?.tags) ? question.tags : []
        
        return (
          <div key={questionId} className="p-4 border rounded-lg hover:bg-muted/30 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <Link 
                  to={`/question/${questionId}`}
                  className="font-medium text-foreground hover:text-[var(--accent-orange)] transition-colors line-clamp-2"
                >
                  {question.title || 'Untitled Question'}
                </Link>
                
                <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                  {category && (
                    <div className="flex items-center gap-1">
                      {IconComponent && <IconComponent className="h-3 w-3" />}
                      <span>{category.name}</span>
                    </div>
                  )}
                  {category && <span>•</span>}
                  <span>{getTimeAgo(question.createdAt)}</span>
                  {question.bounty && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1 text-[var(--accent-orange)]">
                        <Trophy className="h-3 w-3" />
                        <span>{question.bounty}</span>
                      </div>
                    </>
                  )}
                </div>
                
                {tags.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {tags.slice(0, 3).map((tag, idx) => (
                      <Badge key={`${questionId}-${tag}-${idx}`} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {tags.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              
              <Link 
                to={`/question/${questionId}`}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default UserQuestionsList