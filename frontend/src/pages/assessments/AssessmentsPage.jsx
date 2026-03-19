import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getChildAssessments } from '../../api/assessments';
import { getChild } from '../../api/children';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import EmptyState from '../../components/EmptyState';
import CriterionRow from './CriterionRow';
import { CRITERIA_PER_LEVEL } from '../../utils/constants';
import styles from './AssessmentsPage.module.css';

export default function AssessmentsPage() {
  const { childId } = useParams();
  const [child, setChild] = useState(null);
  const [assessments, setAssessments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const { data: childData } = await getChild(childId);
        setChild(childData);

        const enrolmentId = childData.current_enrolment?.enrolment_id;
        const { data } = await getChildAssessments(childId, enrolmentId);
        setAssessments(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [childId]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  const achieved = assessments?.filter((a) => a.status === 'achieved').length || 0;

  return (
    <div>
      <Link to={`/children/${childId}`} className="back-link">&larr; Back to profile</Link>

      <div className="page-header">
        <h1>Assessments</h1>
        <p>
          {child?.first_name}
          {child?.current_level && ` \u2014 Level ${child.current_level.level_number}: ${child.current_level.level_name}`}
        </p>
      </div>

      <div className={styles.progressBar}>
        <div className={styles.progressFill} style={{ width: `${(achieved / CRITERIA_PER_LEVEL) * 100}%` }} />
      </div>
      <p className={styles.progressText}>{achieved} of {CRITERIA_PER_LEVEL} criteria achieved</p>

      {!assessments?.length ? (
        <EmptyState title="No assessments yet" subtitle="Assessment records will appear here once your child is enrolled in a class." />
      ) : (
        <div className={styles.list}>
          {assessments.map((a) => (
            <CriterionRow key={a.assessment_record_id || a.id} assessment={a} />
          ))}
        </div>
      )}
    </div>
  );
}
