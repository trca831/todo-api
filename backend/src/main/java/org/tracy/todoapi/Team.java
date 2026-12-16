package org.tracy.todoapi;

import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
//import jakarta.persistence.Transient;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;

@Entity
@Table(name = "teams")
public class Team implements Comparable<Team> {
    private String mTeamName;
    private String mCoachName;

//    @Transient
//    private Set<Player> mPlayers = new HashSet<>();
@ElementCollection(fetch = FetchType.EAGER)
@CollectionTable(
        name = "team_players",
        joinColumns = @JoinColumn(name = "team_id")
)
private Set<Player> mPlayers = new HashSet<>();

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    protected Team() {}

    public Team(String teamName, String coachName) {
        mTeamName = teamName;
        mCoachName = coachName;
//        mPlayers = new HashSet<Player>();
    }

    Long getId() {
        return id;
    }

    public String getTeamName() {
        return mTeamName;
    }

    public String getCoachName() {
        return mCoachName;
    }

    public Set<Player> getPlayers() {
        return mPlayers;
    }

    public void addSelectedPlayer(Player player) {
        if (mPlayers.size() >= 11) {
            System.out.println("Stop. A team cannot exceed 11 players!");

        } else {
            mPlayers.add(player);
            System.out.printf(
                    "Player added: %s %s%n",
                    player.getFirstName(),
                    player.getLastName()
            );
        }
    }

    public void removeSelectedPlayer(Player player) {
        mPlayers.remove(player);

        System.out.printf(
                "Player removed: %s %s%n",
                player.getFirstName(),
                player.getLastName()
        );
    }

    @Override
    public int compareTo(Team other) {
        return mTeamName.compareTo((other.mTeamName));
    }

    @Override
    public String toString() {
        return String.format("%n Team's Name: %s %n Coach's Name: %s", mTeamName, mCoachName);
    }
}
