import type { Meta, StoryObj } from '@storybook/react-vite';
import { Accordion, Avatar, Badge, Bar, Button, Buttons, Callout, Card, Code, Course, Dot, Empty, Grid, KeyValue, List, Mark, Prose, Ring, Row, Skeleton, Spinner, Stack, Stats, StepNo, Table, Today } from '../src';

const meta: Meta = { title: '정보/정보 표시' };
export default meta;
type S = StoryObj;

/** 크기 셋(40·48·104, 넓은 화면 144). 100 이면 빈틈없이 채움 */
export const RingStory: StoryObj<typeof Ring> = { name: 'Ring', args: { pct: 42, size: 'lg' }, argTypes: { pct: { control: { type: 'range', min: 0, max: 100 } }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } }, render: (a) => <Ring {...a} /> };
export const RingStates: S = { name: 'Ring 상태', render: () => <Buttons><Ring pct={0} /><Ring pct={42} /><Ring pct={100} /><Ring pct={60} label="N3" /><Ring pct={100} icon="check" /><Ring pct={30} size="sm" /><Ring pct={30} color="sky" label="S3" /></Buttons> };
export const BarStory: S = { name: 'Bar', render: () => <Stack>{[0, 35, 100].map((p) => <Bar key={p} pct={p} label="진행" />)}</Stack> };
export const MarkStory: S = { name: 'Mark', render: () => <Buttons><Mark>가</Mark><Mark>N3</Mark><Mark size="lg">漢</Mark><Mark size="lg">DB</Mark><Mark soft>文</Mark><Mark soft size="lg" color="mint">SQL</Mark></Buttons> };
/** 모든 앱 홈의 첫머리. 제목은 다음에 할 일, 버튼은 그 일 */
export const TodayStory: S = { name: 'Today', render: () => <Stack gap="l"><Today pct={38} title="받침을 이어서 배워요" note="스텝 1의 9번째 레슨"><Button variant="primary">이어서 하기</Button><Button>복습 12</Button></Today><Today pct={0} title="첫 레슨을 시작해요" /></Stack> };
export const CardStory: S = { name: 'Card', render: () => <Grid><Card>기본</Card><Card tone="tint">강조 바탕</Card><Card tone="sunken">가라앉은 면</Card><Card href="#x">링크 카드</Card><Card onClick={() => {}}>누르는 카드</Card><Card flush><Table rows={[['여백', '없음']]} /></Card></Grid> };
export const StatsStory: S = { name: 'Stats', render: () => <Stack><Stats items={[{ label: '끝낸 레슨', value: '24' }, { label: '정답률', value: '82%' }, { label: '연속 학습', value: '12일' }]} /><Stats items={[{ label: '완료', value: '0' }, { label: '남음', value: '1,204' }]} /></Stack> };
export const ListStory: S = { name: 'List', render: () => <List><Row title="첫 줄" /><Row title="둘째 줄" /></List> };
export const RowStory: S = { name: 'Row', render: () => <List><Row href="#1" lead={<StepNo n={1} state="done" />} title="〜は〜です" sub="명사 문장" end="100%" /><Row href="#2" lead={<StepNo n={2} state="on" />} title="조사 が와 は를 어떻게 나눠 쓰는지 길게 설명하는 레슨" sub="지금 배우는 레슨" /><Row onClick={() => {}} lead={<StepNo n={3} />} title="누르는 줄" /><Row title="정보만 있는 줄" sub="화살표 없음" end={<Badge>N5</Badge>} /><Row off lead={<StepNo n={5} />} title="아직 준비 중" /><Row href="#f" download title="학습 노트 PDF" sub="24쪽" end="1.2 MB" /></List> };
export const StepNoStory: S = { name: 'StepNo', render: () => <Buttons><StepNo n={1} /><StepNo n={2} state="on" /><StepNo n={3} state="done" /></Buttons> };
export const CourseStory: S = { name: 'Course', render: () => <Grid><Course href="#1" pct={64} label="N3" title="중급 문법" note="38개 중 24개 완료" /><Course href="#2" pct={0} label="N2" title="상급 문법" note="42개" /><Course onClick={() => {}} lead={<Mark size="lg" color="sky">S3</Mark>} title="표식을 쓴 카드" note="진도가 없는 항목" end={<Badge tone="accent">새 코스</Badge>} /><Course href="#4" color="mint" pct={100} title="색을 바꾼 카드" note="완료" /></Grid> };
export const BadgeStory: S = { name: 'Badge', render: () => <Buttons><Badge>기본</Badge><Badge tone="accent">N3</Badge><Badge tone="ok" icon="check">맞음</Badge><Badge tone="ng" icon="x">틀림</Badge><Badge tone="warn">주의</Badge></Buttons> };
export const DotStory: S = { name: 'Dot', render: () => <Buttons><Dot>1</Dot><Dot>12</Dot><Dot>99+</Dot></Buttons> };
export const AvatarStory: S = { name: 'Avatar', render: () => <Buttons><Avatar name="민지" /><Avatar name="ゆき" size="lg" /><Avatar name="그림" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8'%3E%3Crect width='8' height='8' fill='%23b5a0f2'/%3E%3C/svg%3E" /></Buttons> };
export const CalloutStory: S = { name: 'Callout', render: () => <Stack><Callout>기록은 이 기기에 저장돼요.</Callout><Callout tone="tip" title="소리로 외우기">예문을 듣고 따라 읽으면 오래 남아요.</Callout><Callout tone="ok">모두 저장했어요.</Callout><Callout tone="warn" title="헷갈리기 쉬워요">は는 주제, が는 주어예요.</Callout><Callout tone="ng" title="불러오지 못했어요">연결을 확인하고 다시 시도해 주세요.</Callout></Stack> };
export const TableStory: S = { name: 'Table', render: () => <Table rowHead head={['구분', '사전형', 'て형']} rows={[['1그룹', '書く', '書いて'], ['2그룹', '食べる', '食べて'], ['불규칙', 'する', 'して']]} /> };
export const KeyValueStory: S = { name: 'KeyValue', render: () => <Card><KeyValue items={[['음독', 'ガク'], ['훈독', 'まな-ぶ'], ['획수', '8획']]} /></Card> };
export const AccordionStory: S = { name: 'Accordion', render: () => <Accordion items={[{ id: 'a', title: '열린 항목', sub: '보충 설명', body: '펼친 내용이에요.', open: true }, { id: 'b', title: '닫힌 항목', body: '내용' }]} /> };
export const CodeStory: S = { name: 'Code', render: () => <Stack><Code>{'SELECT ename, sal\n  FROM emp\n WHERE deptno = 10;'}</Code><p>문장 속 <code>GROUP BY</code> 표시</p></Stack> };
export const EmptyStory: S = { name: 'Empty', render: () => <Empty icon="bookmark" title="북마크가 없어요" action={<Button>레슨 보기</Button>}>레슨 오른쪽 위의 북마크를 누르면 여기에 모여요.</Empty> };
export const SkeletonStory: S = { name: 'Skeleton', render: () => <Stack><Skeleton height={28} /><Skeleton height={88} /><Skeleton /></Stack> };
export const SpinnerStory: S = { name: 'Spinner', render: () => <Spinner label="불러오는 중" /> };
export const ProseStory: S = { name: 'Prose', render: () => <Prose><p>상태를 나타내는 <strong>ている</strong>는 결과가 남아 있을 때도 써요.</p><h3>만드는 법</h3><ul><li>て형에 いる를 붙여요.</li><li>회화에서는 い가 자주 빠져요.</li></ul><h3>순서</h3><ol><li>동사를 고르고</li><li>て형으로 바꿔요</li></ol></Prose> };
