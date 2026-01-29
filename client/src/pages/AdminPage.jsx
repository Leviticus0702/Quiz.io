import React, { useState, useEffect } from 'react'
import styles from './AdminPage.module.scss'
import GridBackground from '../components/screens/GridBackground';
import GlassCard from '../components/cards/GlassCard';
import Difficulty from '../components/icons/Difficulty';
import Tag from '../components/forms/Tag';
import Table from '../components/table/Table';
import { Link, useLocation, useParams } from 'react-router';
import { FaClipboardQuestion, FaGamepad, FaCat, FaShoePrints } from 'react-icons/fa6';
import SearchBar from '../components/forms/inputs/SearchBar';
import Button from '../components/forms/inputs/Button';
import { adminListQuestions, adminListCategories, adminListMatches, adminRunScraper, adminUpdateQuestion, adminDeleteQuestion } from '../services/api';

const capitaliseFirstLetter = (string) => {
  return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
}

const AdminPage = () => {
  const location = useLocation();
  const { page = 'questions' } = useParams();
  
  // State for table data
  const [pageData, setPageData] = useState([]);
  const [pageHeaders, setPageHeaders] = useState([]);
  const [isEditable, setIsEditable] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [scrapeStatus, setScrapeStatus] = useState(null);
  const [rowIds, setRowIds] = useState([]); // track row id for edit/delete
  const [loading, setLoading] = useState(false);
  const [pageRaw, setPageRaw] = useState([]); // keep raw records aligned to rows

  // Loaders
  const loadQuestions = async (search = '') => {
    setLoading(true);
    try {
      const res = await adminListQuestions(search);
      const raw = res.data || [];
      setRowIds(raw.map(r => r.id));
      setPageRaw(raw);
      const formatted = raw.map((q, index) => ([
        q.category,
        <Difficulty key={`diff-${q.id}`} rating={q.difficulty} />,
        q.questionText,
        q.correctAnswer,
        <div key={`answers-${q.id}`}>{(q.answers || []).map((ans, i) => (
          <Tag key={i} className={styles.answerTag} text={ans} />
        ))}</div>
      ]));
      setPageData(formatted);
      setPageHeaders(['Category', 'Difficulty', 'Question', 'Correct Answer', 'Answers']);
      setIsEditable(true);
    } finally {
      setLoading(false);
    }
  };

  const loadMatches = async (search = '') => {
    setLoading(true);
    try {
      const res = await adminListMatches(search);
      const raw = res.data || [];
      setRowIds(raw.map(r => r.id));
      setPageRaw(raw);
      const formatted = raw.map((m) => ([
        m.title,
        <div key={`categories-${m.id}`}>{(m.categories || []).map((cat, idx) => (
          <Tag key={idx} className={styles.categoryTag} text={cat} />
        ))}</div>,
        m.creator,
        m.participants,
        m.status,
        m.winner ? `${m.winner.name} (${m.winner.score})` : 'N/A'
      ]));
      setPageData(formatted);
      setPageHeaders(['Title', 'Categories', 'Creator', 'Participants', 'Status', 'Winner']);
      setIsEditable(false);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async (search = '') => {
    setLoading(true);
    try {
      const res = await adminListCategories(search);
      const raw = res.data || [];
      setRowIds(raw.map((_, idx) => idx));
      setPageRaw(raw);
      const formatted = raw.map(c => ([c.name, c.questionCount]));
      setPageData(formatted);
      setPageHeaders(['Category', 'Number of Questions']);
      setIsEditable(false);
    } finally {
      setLoading(false);
    }
  };

  const loadPageData = async () => {
    switch(page) {
      case 'questions':
        await loadQuestions(searchText);
        break;
      case 'matches':
        await loadMatches(searchText);
        break;
      case 'categories':
        await loadCategories(searchText);
        break;
      default:
        await loadQuestions(searchText);
    }
  };

  // Edit handlers
  const questionEditFunction = async (rowId, rowIndex) => {
    try {
      const id = rowId ?? rowIds[rowIndex];
      if (!id) return;
      const current = pageData[rowIndex];
      const [catCell,, textCell, correctCell] = current;
      const raw = pageRaw[rowIndex] || {};
      const category = window.prompt('Category:', typeof catCell === 'string' ? catCell : (raw.category || '')) ?? '';
      const difficultyStr = window.prompt('Difficulty (1-5):', String(raw.difficulty ?? 3)) ?? '3';
      const questionText = window.prompt('Question text:', textCell || raw.questionText || '') ?? '';
      const correctAnswer = window.prompt('Correct answer:', correctCell || raw.correctAnswer || '') ?? '';
      const defaultAnswers = Array.isArray(raw.answers) && raw.answers.length > 0 ? raw.answers.join(', ') : String(correctCell || correctAnswer || '');
      const answersCsv = window.prompt('Answers (comma separated, include correct):', defaultAnswers) ?? defaultAnswers;
      let answers = answersCsv.split(',').map(s => s.trim()).filter(Boolean);
      if (!answers.includes(correctAnswer) && correctAnswer) {
        answers = [...answers, correctAnswer];
      }
      const difficulty = Math.max(1, Math.min(5, parseInt(difficultyStr || '3', 10)));
      await adminUpdateQuestion(id, { category, difficulty, questionText, correctAnswer, answers });
      await loadQuestions(searchText);
    } catch (e) {
      console.error('Edit failed:', e);
      alert('Failed to update question');
    }
  };

  const questionDeleteFunction = async (rowId, rowIndex) => {
    try {
      const id = rowId ?? rowIds[rowIndex];
      if (!id) return;
      if (!window.confirm('Delete this question?')) return;
      await adminDeleteQuestion(id);
      await loadQuestions(searchText);
    } catch (e) {
      console.error('Delete failed:', e);
      alert('Failed to delete question');
    }
  };

  useEffect(() => {
    loadPageData();
  }, [page, location]);

  useEffect(() => {
    const handle = setTimeout(() => {
      loadPageData();
    }, 300);
    return () => clearTimeout(handle);
  }, [searchText, page]);

  const triggerScraper = async () => {
    try {
      setScrapeStatus('Running...');
      const data = await adminRunScraper(30);
      setScrapeStatus(`Done: ${data.createdQuestions} new questions.`);
      if (page === 'questions') {
        await loadQuestions(searchText); // refresh after scrape
      }
    } catch (e) {
      setScrapeStatus('Error triggering scraper');
    }
  }

  return (
    <GridBackground className={styles.pageContainer}>
      <GlassCard className={styles.contentContainer}>
        <div className={styles.content}>
          <div className={styles.navigation}>
            <h2 className={styles.title}>
              Admin Dashboard: 
              <mark>{capitaliseFirstLetter(page)}</mark>
            </h2>
            <div className={styles.navLinks}>
              <Link to="/admin/questions" className={styles.navLink}>
                <FaClipboardQuestion className={styles.navIcon} />
                Questions
              </Link>
              <div className={styles.vertical}></div>
              <Link to="/admin/matches" className={styles.navLink}>
                <FaGamepad className={styles.navIcon} />
                Matches
              </Link>
              <div className={styles.vertical}></div>
              <Link to="/admin/categories" className={styles.navLink}>
                <FaCat className={styles.navIcon} />
                Categories
              </Link>
              <button 
                className={styles.scraperButton} 
                onClick={triggerScraper}>
                  <FaShoePrints className={styles.navIcon} />
                Run Scraper
              </button>
            </div>
          </div>

          <div className={styles.contentBody}>
            <SearchBar
              className={styles.searchBar}
              placeholder={`Search ${page}...`}
              onClick={() => {}}
              searchText={searchText}
              setSearchText={setSearchText}
            />
            <Table 
              data={pageData}
              headers={pageHeaders}
              className={styles.dataTable}
              editable={isEditable}
              rowIds={rowIds}
              onEdit={isEditable ? questionEditFunction : undefined}
              onDelete={isEditable ? questionDeleteFunction : undefined}
            />
            {scrapeStatus && (
              <div className={styles.scrapeStatus}>
                {scrapeStatus}
              </div>
            )}
          </div>
        </div>
      </GlassCard>
    </GridBackground>
  )
}
  
export default AdminPage
