import {
  Box,
  Button, Card, CardActions, CardContent,
} from '@mui/material';
import {useDraft} from '../../Drafts'
import { useTranslation } from 'react-i18next';
import styles from './DegustationList.module.css';

const DegustationList = () => {
  const {start,resume,ready,draft}=useDraft()
  const { t, i18n } = useTranslation();

  return (
    <div className={styles.container}>
      <Box sx={{ display: 'inline-block', mx: '2px' }}>
        <Card variant='outlined'>
          <CardContent className={styles.placeholderContent}>
            <p>{ t('degustation.no-degustations') }</p>
          </CardContent>
          <CardActions>
            {draft&&<Button onClick={resume}>Resume</Button>}
              <Button disabled={!ready} onClick={start} size="small">{ t('degustation.start-degustation') }</Button>
            
          </CardActions>
        </Card>
      </Box>
    </div>
  );
};

export default DegustationList;
