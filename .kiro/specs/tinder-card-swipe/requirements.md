# Requirements Document

## Introduction

本项目是一个微信小程序，实现类似 Tinder 的卡片滑动交互效果。用户可以通过左右滑动卡片来进行选择操作，向右滑动表示"喜欢/加入"，向左滑动表示"拒绝/跳过"。小程序使用微信原生开发框架，不使用 uniapp 等混合开发框架。

## Glossary

- **Card（卡片）**: 展示角色信息的可滑动 UI 组件，包含角色图片、名称、职业，带圆角边框
- **Swipe（滑动）**: 用户手指在屏幕上拖动卡片的手势操作
- **Swipe Right（右滑）**: 向右滑动卡片，表示接受/喜欢
- **Swipe Left（左滑）**: 向左滑动卡片，表示拒绝/跳过
- **Card Stack（卡片堆栈）**: 多张卡片叠放的视觉效果，当前卡片在最上层，背景为棋盘格纹理
- **Overlay（覆盖层）**: 滑动时显示在卡片上方的白色气泡提示文字
- **Header（顶部栏）**: 包含 Logo 文字和筛选图标的顶部导航区域
- **Info Bar（信息栏）**: 卡片下方显示玩家名称和故事进度的区域
- **Tab Bar（标签栏）**: 底部包含 3 个导航图标的标签栏

## Requirements

### Requirement 1

**User Story:** As a user, I want to see the app header, so that I can identify the app and access filters.

#### Acceptance Criteria

1. WHEN the mini program loads THEN the Header SHALL display "Logo" text on the left side
2. WHEN the mini program loads THEN the Header SHALL display a filter/settings icon on the right side
3. WHEN a user taps the filter icon THEN the Header SHALL trigger a filter action or navigation

### Requirement 2

**User Story:** As a user, I want to see a story description, so that I understand the context of the current character encounter.

#### Acceptance Criteria

1. WHEN viewing the main page THEN the Description_Text SHALL display centered below the header
2. WHEN a card is displayed THEN the Description_Text SHALL show contextual text such as "You meet a proud young man with a flame in his hand."

### Requirement 3

**User Story:** As a user, I want to see character cards with their information, so that I can learn about each character before making a decision.

#### Acceptance Criteria

1. WHEN the mini program loads THEN the Card_Component SHALL display the character image filling the card area with rounded corners
2. WHEN a card is displayed THEN the Card_Component SHALL show the character name in white text at the bottom left of the card
3. WHEN a card is displayed THEN the Card_Component SHALL show the character profession in smaller white text below the name
4. WHEN multiple cards exist THEN the Card_Stack SHALL display a checkered pattern background behind the cards
5. WHEN displaying the card THEN the Card_Component SHALL fill the available card container area with minimal margins (16rpx) to maximize card visibility

### Requirement 4

**User Story:** As a user, I want to swipe cards left or right, so that I can make choices about each character.

#### Acceptance Criteria

1. WHEN a user touches and drags a card horizontally THEN the Card_Component SHALL follow the finger movement with corresponding rotation
2. WHEN a user drags a card to the right beyond a threshold THEN the Card_Component SHALL display a white speech bubble overlay with "Would you like to join my team?" text
3. WHEN a user drags a card to the left beyond a threshold THEN the Card_Component SHALL display a white speech bubble overlay with "Bye..." text
4. WHEN a user releases a card beyond the swipe threshold THEN the Card_Component SHALL animate off screen in the swipe direction
5. WHEN a user releases a card before reaching the threshold THEN the Card_Component SHALL animate back to its original position

### Requirement 5

**User Story:** As a user, I want to see smooth animations during card interactions, so that the experience feels natural and responsive.

#### Acceptance Criteria

1. WHEN a card is being dragged THEN the Card_Component SHALL rotate proportionally to the horizontal displacement
2. WHEN a card animates off screen THEN the Card_Component SHALL complete the animation within 300 milliseconds
3. WHEN a card returns to center THEN the Card_Component SHALL animate smoothly within 200 milliseconds
4. WHEN a card is removed THEN the Next_Card SHALL animate to the front position

### Requirement 6

**User Story:** As a user, I want to see a stack of cards, so that I know there are more characters to view.

#### Acceptance Criteria

1. WHEN multiple cards exist THEN the Card_Stack SHALL display cards in a layered arrangement with the active card on top
2. WHEN the top card is swiped away THEN the Card_Stack SHALL promote the next card to the top position
3. WHEN displaying stacked cards THEN the Card_Stack SHALL show a visual depth effect with slight scale difference for background cards

### Requirement 7

**User Story:** As a user, I want to see my player info and story progress, so that I know my identity and how far I am in the story.

#### Acceptance Criteria

1. WHEN viewing the main page THEN the Info_Bar SHALL display "Player00" text on the left side
2. WHEN viewing the main page THEN the Info_Bar SHALL display "Story Progress" label with current position in "X/20" format on the right side
3. WHEN a card is swiped away THEN the Progress_Counter SHALL increment by one

### Requirement 8

**User Story:** As a user, I want to navigate between different sections of the app using a tab bar, so that I can access various features.

#### Acceptance Criteria

1. WHEN viewing any page THEN the Tab_Bar SHALL display at the bottom of the screen with a white background
2. WHEN viewing the tab bar THEN the Tab_Bar SHALL show three icons: a person icon, a document icon, and a message icon
3. WHEN a user taps a tab icon THEN the Navigation_System SHALL switch to the corresponding page
4. WHEN a tab is active THEN the Tab_Bar SHALL highlight the active icon in purple color

### Requirement 9

**User Story:** As a user, I want the swipe overlay text to appear smoothly, so that I understand my action before confirming.

#### Acceptance Criteria

1. WHEN dragging right past 20% of screen width THEN the Card_Component SHALL begin showing the positive speech bubble overlay with increasing opacity
2. WHEN dragging left past 20% of screen width THEN the Card_Component SHALL begin showing the negative speech bubble overlay with increasing opacity
3. WHEN the drag direction reverses THEN the Card_Component SHALL fade out the current overlay and potentially show the opposite one
