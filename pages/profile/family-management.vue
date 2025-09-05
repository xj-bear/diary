<template>
  <view class="family-management-page">
    <view v-if="familyMembers.length === 0" class="empty-state">
      <image src="/static/images/empty.png" class="empty-image" />
      <text class="empty-text">还没有其他家庭成员</text>
    </view>
    
    <scroll-view v-else class="member-list" scroll-y>
      <view class="member-card" v-for="member in familyMembers" :key="member.id">
        <image :src="member.avatar" class="member-avatar" />
        <view class="member-info">
          <view class="member-nickname">{{ member.nickname }}</view>
          <view class="member-relationship">{{ member.relationship }}</view>
        </view>
        <view class="member-role" :class="{ 'role-admin': member.role === 'admin' }">
          {{ member.role === 'admin' ? '管理员' : '成员' }}
        </view>
        <view class="member-actions" @click="showMemberMenu(member)">
          <uni-icons type="more-filled" size="24" color="#999"></uni-icons>
        </view>
      </view>
    </scroll-view>
    
    <view class="bottom-bar">
      <button class="add-member-btn" @click="inviteMember">
        <uni-icons type="personadd" size="20" color="#fff" style="margin-right: 10rpx;"></uni-icons>
        邀请新成员
      </button>
    </view>
  </view>
</template>

<script>
import { mockFamilyMembers } from '@/mock/mock-data.js';

export default {
  data() {
    return {
      familyMembers: []
    };
  },
  onLoad() {
    this.loadFamilyMembers();
  },
  methods: {
    loadFamilyMembers() {
      this.familyMembers = mockFamilyMembers;
    },
    inviteMember() {
      uni.navigateTo({
        url: '/pages/profile/invite-family'
      });
    },
    showMemberMenu(member) {
      uni.showActionSheet({
        itemList: ['设为管理员', '移出家庭'],
        success: (res) => {
          if (res.tapIndex === 0) {
            this.setAdmin(member);
          } else if (res.tapIndex === 1) {
            this.removeMember(member);
          }
        }
      });
    },
    setAdmin(member) {
      uni.showToast({
        title: `已将 ${member.nickname} 设为管理员`,
        icon: 'none'
      });
    },
    removeMember(member) {
      uni.showModal({
        title: '确认移出',
        content: `确定要将 ${member.nickname} 移出家庭吗？`,
        success: (res) => {
          if (res.confirm) {
            uni.showToast({
              title: `${member.nickname} 已被移出`,
              icon: 'none'
            });
            // Here you would typically call an API to remove the member
            // For mock purposes, we can filter the list
            this.familyMembers = this.familyMembers.filter(m => m.id !== member.id);
          }
        }
      });
    }
  }
};
</script>

<style scoped>
.family-management-page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f7f8fa;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-bottom: 100rpx;
}

.empty-image {
  width: 300rpx;
  height: 300rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.member-list {
  flex: 1;
  padding: 20rpx;
  box-sizing: border-box;
}

.member-card {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.03);
}

.member-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50rpx;
  margin-right: 24rpx;
}

.member-info {
  flex: 1;
}

.member-nickname {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.member-relationship {
  font-size: 26rpx;
  color: #999;
}

.member-role {
  font-size: 24rpx;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  background-color: #eee;
  color: #666;
  margin-right: 20rpx;
}

.role-admin {
  background-color: #f7f1ff;
  color: #6f42c1;
}

.member-actions {
  padding: 10rpx;
}

.bottom-bar {
  padding: 30rpx;
  background-color: #fff;
  box-shadow: 0 -2rpx 16rpx rgba(0, 0, 0, 0.05);
}

.add-member-btn {
  width: 100%;
  height: 90rpx;
  line-height: 90rpx;
  border-radius: 45rpx;
  background: #6f42c1;
  color: #fff;
  font-size: 32rpx;
  font-weight: bold;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.3s;
}

.add-member-btn:active {
  background-color: #59369a;
}
</style>
