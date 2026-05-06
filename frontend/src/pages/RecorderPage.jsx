import { Recorder } from '../components/Recorder';
import { SpeakerEditor } from '../components/SpeakerEditor';

export function RecorderPage({ showSpeakerEditor, ...props }) {
  return (
    <>
      <Recorder {...props} />
      {showSpeakerEditor && props.speakers.length > 0 && (
        <SpeakerEditor
          speakers={props.speakers}
          onUpdateSpeaker={props.onUpdateSpeaker}
          onClose={props.onCloseSpeakerEditor}
        />
      )}
    </>
  );
}